import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { PackagesService } from './packages.service.js';

import { CreatePackageDto } from './dto/create-package.dto.js';
import { UpdatePackageDto } from './dto/update-package.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Packages')
@Controller('packages')
export class PackagesController {
  constructor(
    private readonly packagesService: PackagesService,
  ) {}

  // Customer: melihat paket berdasarkan studio
  @Get('studio/:studioId')
  @ApiOperation({
    summary: 'Get active packages by studio',
  })
  findByStudio(
    @Param('studioId') studioId: string,
  ) {
    return this.packagesService.findByStudio(studioId);
  }

  // Admin: melihat seluruh paket
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all packages including inactive packages (Admin only)',
  })
  findAll() {
    return this.packagesService.findAll();
  }

  // Admin: membuat paket
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create package (Admin only)',
  })
  create(
    @Body() dto: CreatePackageDto,
  ) {
    return this.packagesService.create(dto);
  }

  // Admin: mengubah paket
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update package (Admin only)',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePackageDto,
  ) {
    return this.packagesService.update(id, dto);
  }

  // Admin: menonaktifkan paket
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Deactivate package (Admin only)',
  })
  deactivate(
    @Param('id') id: string,
  ) {
    return this.packagesService.deactivate(id);
  }
}