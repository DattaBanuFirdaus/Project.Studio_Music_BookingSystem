import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateStudioDto } from './dto/create-studio.dto.js';
import { UpdateStudioDto } from './dto/update-studio.dto.js';
import { StorageService } from '../storage/storage.service.js';

@Injectable()
export class StudiosService {
 constructor(
  private readonly prisma: PrismaService,
  private readonly storageService: StorageService,
) {}

async uploadImage(
  id: string,
  file: Express.Multer.File,
) {
  const studio = await this.findForAdmin(id);

  if (!file) {
    throw new BadRequestException('Image file is required');
  }

  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    throw new BadRequestException(
      'Only JPG, PNG, and WEBP images are allowed',
    );
  }

  const uploadedFile = await this.storageService.uploadFile(
    file,
    'studio-images',
    'studios',
  );

  const updatedStudio = await this.prisma.studio.update({
    where: {
      id: studio.id,
    },
    data: {
      imageUrl: uploadedFile.url,
    },
  });

  return {
    message: 'Studio image uploaded successfully',
    studio: updatedStudio,
  };
}


async findAll(includeInactive = false) {
  return this.prisma.studio.findMany({
    where: includeInactive
      ? {}
      : {
          isActive: true,
        },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

  async findOne(id: string) {
    const studio = await this.prisma.studio.findFirst({
      where: {
        id,
        isActive: true,
      },
    });

    if (!studio) {
      throw new NotFoundException('Studio not found');
    }

    return studio;
  }

  async create(dto: CreateStudioDto) {
    return this.prisma.studio.create({
      data: {
        name: dto.name,
        description: dto.description,
        imageUrl: dto.imageUrl,
      },
    });
  }

  async update(
    id: string,
    dto: UpdateStudioDto,
  ) {
    await this.findForAdmin(id);

    return this.prisma.studio.update({
      where: {
        id,
      },
      data: dto,
    });
  }

  async deactivate(id: string) {
    await this.findForAdmin(id);

    return this.prisma.studio.update({
      where: {
        id,
      },
      data: {
        isActive: false,
      },
    });
  }

  private async findForAdmin(id: string) {
    const studio = await this.prisma.studio.findUnique({
      where: {
        id,
      },
    });

    if (!studio) {
      throw new NotFoundException('Studio not found');
    }

    return studio;
  }
}
