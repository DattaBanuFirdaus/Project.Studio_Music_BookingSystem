
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreatePackageDto } from './dto/create-package.dto.js';
import { UpdatePackageDto } from './dto/update-package.dto.js';

@Injectable()
export class PackagesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll() {
    return this.prisma.package.findMany({
      include: {
        studio: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByStudio(studioId: string) {
    const studio = await this.prisma.studio.findFirst({
      where: {
        id: studioId,
        isActive: true,
      },
    });

    if (!studio) {
      throw new NotFoundException('Studio not found');
    }

    return this.prisma.package.findMany({
      where: {
        studioId,
        isActive: true,
      },
      orderBy: {
        price: 'asc',
      },
    });
  }

  async create(dto: CreatePackageDto) {
    const studio = await this.prisma.studio.findUnique({
      where: {
        id: dto.studioId,
      },
    });

    if (!studio) {
      throw new NotFoundException('Studio not found');
    }

    return this.prisma.package.create({
      data: {
        studioId: dto.studioId,
        name: dto.name,
        duration: dto.duration,
        price: dto.price,
      },
    });
  }

  async update(
    id: string,
    dto: UpdatePackageDto,
  ) {
    await this.findForAdmin(id);

    if (dto.studioId) {
      const studio = await this.prisma.studio.findUnique({
        where: {
          id: dto.studioId,
        },
      });

      if (!studio) {
        throw new NotFoundException('Studio not found');
      }
    }

    return this.prisma.package.update({
      where: {
        id,
      },
      data: dto,
    });
  }

  async deactivate(id: string) {
    await this.findForAdmin(id);

    return this.prisma.package.update({
      where: {
        id,
      },
      data: {
        isActive: false,
      },
    });
  }

  private async findForAdmin(id: string) {
    const packageData = await this.prisma.package.findUnique({
      where: {
        id,
      },
    });

    if (!packageData) {
      throw new NotFoundException('Package not found');
    }

    return packageData;
  }
}
