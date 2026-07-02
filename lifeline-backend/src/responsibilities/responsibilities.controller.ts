import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ResponsibilityStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ResponsibilitiesService } from './responsibilities.service';
import { CreateResponsibilityDto } from './dto/create-responsibility.dto';
import { UpdateResponsibilityDto } from './dto/update-responsibility.dto';
import { CompleteResponsibilityDto } from './dto/complete-responsibility.dto';

@ApiTags('responsibilities')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('responsibilities')
export class ResponsibilitiesController {
  constructor(private responsibilitiesService: ResponsibilitiesService) {}

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateResponsibilityDto,
  ) {
    return this.responsibilitiesService.create(userId, dto);
  }

  @Get()
  findAll(
    @CurrentUser('id') userId: string,
    @Query('status') status?: ResponsibilityStatus,
  ) {
    return this.responsibilitiesService.findAllForUser(userId, { status });
  }

  @Get(':id')
  findOne(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.responsibilitiesService.findOne(userId, id);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateResponsibilityDto,
  ) {
    return this.responsibilitiesService.update(userId, id, dto);
  }

  @Post(':id/complete')
  complete(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: CompleteResponsibilityDto,
  ) {
    return this.responsibilitiesService.complete(userId, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.responsibilitiesService.softDelete(userId, id);
  }
}
