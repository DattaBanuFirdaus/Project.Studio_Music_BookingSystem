import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';

import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { RejectPaymentDto } from './dto/reject-payment.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  // Customer mengirim pembayaran beserta bukti.
  async create(
    userId: string,
    dto: CreatePaymentDto,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Payment proof is required',
      );
    }

    const billing = await this.prisma.billing.findFirst({
      where: {
        id: dto.billingId,
        booking: {
          userId,
        },
      },
      include: {
        booking: true,
        payments: true,
      },
    });

    if (!billing) {
      throw new NotFoundException('Billing not found');
    }

    const booking = billing.booking;

    if (booking.status !== 'PENDING') {
      throw new BadRequestException(
        'This booking is not waiting for payment',
      );
    }

    if (
      booking.expiresAt &&
      booking.expiresAt.getTime() <= Date.now()
    ) {
      throw new BadRequestException(
        'Payment period has expired',
      );
    }

    const existingPayment = billing.payments.some(
      (payment) =>
        payment.status === 'PENDING' ||
        payment.status === 'VERIFIED',
    );

    if (existingPayment) {
      throw new ConflictException(
        'A pending or verified payment already exists',
      );
    }

    const uploadedFile =
      await this.storageService.uploadPrivateFile(
        file,
        'payment-proofs',
        'payments',
      );

    return this.prisma.payment.create({
      data: {
        billingId: billing.id,
        method: dto.method,
        status: 'PENDING',
        proofUrl: uploadedFile.filePath,
      },
      select: {
        id: true,
        billingId: true,
        method: true,
        status: true,
        createdAt: true,
      },
    });
  }

  // Customer melihat riwayat pembayaran miliknya.
  async findMyPayments(userId: string) {
    const payments = await this.prisma.payment.findMany({
      where: {
        billing: {
          booking: {
            userId,
          },
        },
      },
      include: {
        billing: {
          include: {
            booking: {
              select: {
                id: true,
                status: true,
                studio: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return Promise.all(
      payments.map(async (payment) => ({
        ...payment,
        proofUrl: payment.proofUrl
          ? await this.storageService.createSignedUrl(
              'payment-proofs',
              payment.proofUrl,
            )
          : null,
      })),
    );
  }

  // Admin melihat seluruh pembayaran.
  async findAll() {
    const payments = await this.prisma.payment.findMany({
      include: {
        billing: {
          include: {
            booking: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
                studio: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return Promise.all(
      payments.map(async (payment) => ({
        ...payment,
        proofUrl: payment.proofUrl
          ? await this.storageService.createSignedUrl(
              'payment-proofs',
              payment.proofUrl,
            )
          : null,
      })),
    );
  }

  // Admin menerima pembayaran.
  async verify(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        billing: {
          include: {
            booking: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException(
        'Only pending payments can be verified',
      );
    }

    const booking = payment.billing.booking;

    if (
      booking.status !== 'PENDING' ||
      (
        booking.expiresAt &&
        booking.expiresAt.getTime() <= Date.now()
      )
    ) {
      throw new BadRequestException(
        'Booking is no longer eligible for payment verification',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id },
        data: {
          status: 'VERIFIED',
          verifiedAt: new Date(),
          rejectionNote: null,
        },
      });

      await tx.booking.update({
        where: {
          id: booking.id,
        },
        data: {
          status: 'CONFIRMED',
        },
      });

      return {
        message: 'Payment verified successfully',
        payment: updatedPayment,
      };
    });
  }

  // Admin menolak pembayaran.
  async reject(
    id: string,
    dto: RejectPaymentDto,
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        billing: {
          include: {
            booking: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException(
        'Only pending payments can be rejected',
      );
    }

    if (payment.billing.booking.status !== 'PENDING') {
      throw new BadRequestException(
        'Booking is no longer waiting for payment',
      );
    }

    return this.prisma.payment.update({
      where: { id },
      data: {
        status: 'REJECTED',
        rejectionNote: dto.rejectionNote,
      },
      select: {
        id: true,
        billingId: true,
        status: true,
        rejectionNote: true,
        updatedAt: true,
      },
    });
  }
}