import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiConsumes,
  ApiBody,

} from '@nestjs/swagger';

import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';


import { StudiosService } from './studios.service.js';

import { CreateStudioDto } from './dto/create-studio.dto.js';
import { UpdateStudioDto } from './dto/update-studio.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Studios')
@Controller('studios')
export class StudiosController {
  constructor(
    private readonly studiosService: StudiosService,
  ) {}


@Post(':id/image')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@UseInterceptors(
  FileInterceptor('file', {
    storage: memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
    fileFilter: (req, file, callback) => {
      const allowedMimeTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
      ];

      if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(
          new BadRequestException(
            'Only JPG, PNG, and WEBP images are allowed',
          ),
          false,
        );
      }

      callback(null, true);
    },
  }),
)
@ApiBearerAuth()
@ApiConsumes('multipart/form-data')
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      file: {
        type: 'string',
        format: 'binary',
      },
    },
    required: ['file'],
  },
})
@ApiOperation({
  summary: 'Upload studio image (Admin only)',
})
uploadImage(
  @Param('id') id: string,
  @UploadedFile() file: Express.Multer.File,
) {
  return this.studiosService.uploadImage(id, file);
}

  
@Get()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
@ApiOperation({
  summary: 'Get all studios including inactive studios (Admin only)',
})
@ApiQuery({
  name: 'includeInactive',
  required: false,
  type: String,
  example: 'true',
  description: 'Include inactive studios. Defaults to true.',
})
findAllAdmin(
  @Query('includeInactive') includeInactive?: string,
) {
  return this.studiosService.findAll(
    includeInactive !== 'false',
  );
}

@Get('public')
@ApiOperation({
  summary: 'Get all active studios (Public)',
})
findAllPublic() {
  return this.studiosService.findAll(false);
}


  @Get(':id')
  @ApiOperation({
    summary: 'Get studio detail',
  })
  findOne(@Param('id') id: string) {
    return this.studiosService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create studio (Admin only)',
  })
  create(@Body() dto: CreateStudioDto) {
    return this.studiosService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update studio (Admin only)',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStudioDto,
  ) {
    return this.studiosService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Deactivate studio (Admin only)',
  })
  deactivate(@Param('id') id: string) {
    return this.studiosService.deactivate(id);
  }
}
