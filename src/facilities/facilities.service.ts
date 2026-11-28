
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateFacilityDto } from './dto/create-facility.dto.js';
import { UpdateFacilityDto } from './dto/update-facility.dto.js';
import { SetStudioFacilitiesDto } from './dto/set-studio-facilities.dto.js';

@Injectable()
export class FacilitiesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Admin: melihat seluruh fasilitas
  async findAll() {
    return this.prisma.facility.findMany({
      include: {
        studios: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  // Customer: melihat fasilitas berdasarkan studio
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

    return this.prisma.facility.findMany({
      where: {
        studios: {
          some: {
            id: studioId,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  // Admin: membuat fasilitas
  async create(dto: CreateFacilityDto) {
    const existingFacility = await this.prisma.facility.findUnique({
      where: {
        name: dto.name,
      },
    });

    if (existingFacility) {
      throw new ConflictException('Facility already exists');
    }

    return this.prisma.facility.create({
      data: {
        name: dto.name,
      },
    });
  }

  // Admin: mengubah fasilitas
  async update(
    id: string,
    dto: UpdateFacilityDto,
  ) {
    await this.findForAdmin(id);

    if (dto.name) {
      const existingFacility = await this.prisma.facility.findUnique({
        where: {
          name: dto.name,
        },
      });

      if (existingFacility && existingFacility.id !== id) {
        throw new ConflictException('Facility name already exists');
      }
    }

    return this.prisma.facility.update({
      where: {
        id,
      },
      data: dto,
    });
  }

  // Admin: menghapus fasilitas
  async remove(id: string) {
    await this.findForAdmin(id);

    return this.prisma.facility.delete({
      where: {
        id,
      },
    });
  }

  // Admin: mengatur fasilitas milik studio
  async setStudioFacilities(
    studioId: string,
    dto: SetStudioFacilitiesDto,
  ) {
    const studio = await this.prisma.studio.findUnique({
      where: {
        id: studioId,
      },
    });

    if (!studio) {
      throw new NotFoundException('Studio not found');
    }

    const facilities = await this.prisma.facility.findMany({
      where: {
        id: {
          in: dto.facilityIds,
        },
      },
      select: {
        id: true,
      },
    });

    if (facilities.length !== dto.facilityIds.length) {
      throw new NotFoundException('One or more facilities not found');
    }

    return this.prisma.studio.update({
      where: {
        id: studioId,
      },
      data: {
        facilities: {
          set: dto.facilityIds.map((id) => ({ id })),
        },
      },
      include: {
        facilities: true,
      },
    });
  }

  // Memastikan fasilitas tersedia
  private async findForAdmin(id: string) {
    const facility = await this.prisma.facility.findUnique({
      where: {
        id,
      },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    return facility;
  }
}
