
import { Module } from '@nestjs/common';

import { StudiosController } from './studios.controller.js';
import { StudiosService } from './studios.service.js';

import { StorageModule } from '../storage/storage.module.js';

@Module({
  imports: [StorageModule],
  controllers: [StudiosController],
  providers: [StudiosService],
})
export class StudiosModule {}
