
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

import { FacilitiesService } from './facilities.service.js';

import { CreateFacilityDto } from './dto/create-facility.dto.js';
import { UpdateFacilityDto } from './dto/update-facility.dto.js';
import { SetStudioFacilitiesDto } from './dto/set-studio-facilities.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Facilities')
@Controller('facilities')
export class FacilitiesController {
  constructor(
    private readonly facilitiesService: FacilitiesService,
  ) {}

  // Customer: melihat fasilitas berdasarkan studio
  @Get('studio/:studioId')
  @ApiOperation({
    summary: 'Get facilities by studio',
  })
  findByStudio(
    @Param('studioId') studioId: string,
  ) {
    return this.facilitiesService.findByStudio(studioId);
  }

  // Admin: melihat seluruh fasilitas
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all facilities (Admin only)',
  })
  findAll() {
    return this.facilitiesService.findAll();
  }

  // Admin: membuat fasilitas
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create facility (Admin only)',
  })
  create(
    @Body() dto: CreateFacilityDto,
  ) {
    return this.facilitiesService.create(dto);
  }

  // Admin: mengubah fasilitas
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update facility (Admin only)',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFacilityDto,
  ) {
    return this.facilitiesService.update(id, dto);
  }

  // Admin: menghapus fasilitas
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete facility (Admin only)',
  })
  remove(
    @Param('id') id: string,
  ) {
    return this.facilitiesService.remove(id);
  }

  // Admin: mengatur fasilitas studio
  @Patch('studio/:studioId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Set studio facilities (Admin only)',
  })
  setStudioFacilities(
    @Param('studioId') studioId: string,
    @Body() dto: SetStudioFacilitiesDto,
  ) {
    return this.facilitiesService.setStudioFacilities(
      studioId,
      dto,
    );
  }
}
