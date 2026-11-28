
import { PartialType } from '@nestjs/swagger';

import { CreateStudioDto } from './create-studio.dto.js';

export class UpdateStudioDto extends PartialType(CreateStudioDto) {}
