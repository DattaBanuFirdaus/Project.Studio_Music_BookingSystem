
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { Prisma } from '../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Customer: membuat booking
  async create(
    userId: string,
    dto: CreateBookingDto,
  ) {
    const startTime = new Date(dto.startTime);

    if (startTime.getTime() <= Date.now()) {
      throw new BadRequestException(
        'Booking start time must be in the future',
      );
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // Memastikan studio tersedia
          const studio = await tx.studio.findFirst({
            where: {
              id: dto.studioId,
              isActive: true,
            },
          });

          if (!studio) {
            throw new NotFoundException(
              'Studio not found or inactive',
            );
          }

          // Memastikan paket tersedia dan milik studio
          const packageData = await tx.package.findFirst({
            where: {
              id: dto.packageId,
              studioId: dto.studioId,
              isActive: true,
            },
          });

          if (!packageData) {
            throw new NotFoundException(
              'Package not found or inactive for this studio',
            );
          }

          // Menghitung waktu selesai
          const endTime = new Date(
            startTime.getTime() +
            packageData.duration * 60 * 1000,
          );

          const now = new Date();

          // Memeriksa jadwal yang bertabrakan
          const conflictingBooking =
            await tx.booking.findFirst({
              where: {
                studioId: dto.studioId,

                startTime: {
                  lt: endTime,
                },

                endTime: {
                  gt: startTime,
                },

                OR: [
                  {
                    status: 'CONFIRMED',
                  },
                  {
                    status: 'PENDING',
                    OR: [
                      {
                        expiresAt: null,
                      },
                      {
                        expiresAt: {
                          gt: now,
                        },
                      },
                    ],
                  },
                ],
              },
            });

          if (conflictingBooking) {
            throw new ConflictException(
              'Studio is already booked at this time',
            );
          }

          // Membuat booking sekaligus billing
          const booking = await tx.booking.create({
            data: {
              userId,
              studioId: dto.studioId,
              packageId: dto.packageId,
              startTime,
              endTime,
              priceSnapshot: packageData.price,
              durationSnapshot: packageData.duration,
              status: 'PENDING',
              expiresAt: new Date(
                Date.now() + 15 * 60 * 1000,
              ),

              billing: {
                create: {
                  amount: packageData.price,
                },
              },
            },

            include: {
              studio: {
                select: {
                  id: true,
                  name: true,
                },
              },
              package: {
                select: {
                  id: true,
                  name: true,
                  duration: true,
                  price: true,
                },
              },
              billing: true,
            },
          });

          return {
            message: 'Booking created successfully',
            booking,
          };
        },
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel.Serializable,
        },
      );
    } catch (error) {
      // Konflik transaksi akibat perubahan data bersamaan
      if (
        error instanceof
        Prisma.PrismaClientKnownRequestError
      ) {
        if (error.code === 'P2034') {
          throw new ConflictException(
            'Booking could not be completed because the schedule changed. Please try again.',
          );
        }
      }

      throw error;
    }
  }

  // Customer: melihat booking miliknya
  async findMyBookings(userId: string) {
    return this.prisma.booking.findMany({
      where: {
        userId,
      },
      include: {
        studio: {
          select: {
            id: true,
            name: true,
            imageUrl: true,
          },
        },
        package: {
          select: {
            id: true,
            name: true,
            duration: true,
          },
        },
        billing: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Admin: melihat seluruh booking
  async findAll() {
    return this.prisma.booking.findMany({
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
        package: {
          select: {
            id: true,
            name: true,
          },
        },
        billing: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
  async expirePendingBookings() {
  const now = new Date();

  const result = await this.prisma.booking.updateMany({
    where: {
      status: 'PENDING',
      expiresAt: {
        lte: now,
      },
    },
    data: {
      status: 'EXPIRED',
    },
  });

  return result.count;
}
}

