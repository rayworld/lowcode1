import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DynamicDataService } from './dynamic-data.service';

@ApiTags('Dynamic Data')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications/:appId/data')
export class DynamicDataController {
  constructor(private readonly dynamicData: DynamicDataService) {}

  @Get(':entityId')
  @ApiOperation({ summary: 'List records for a dynamic entity' })
  async list(@Param('entityId') entityId: string, @Query() filters?: Record<string, unknown>) {
    return { success: true, data: await this.dynamicData.list(entityId, filters) };
  }

  @Get(':entityId/:recordId')
  @ApiOperation({ summary: 'Get a single record by ID' })
  async get(@Param('entityId') entityId: string, @Param('recordId') recordId: string) {
    return { success: true, data: await this.dynamicData.get(entityId, recordId) };
  }

  @Post(':entityId')
  @ApiOperation({ summary: 'Create a record' })
  async create(@Param('entityId') entityId: string, @Body() data: Record<string, unknown>) {
    return { success: true, data: await this.dynamicData.create(entityId, data) };
  }

  @Patch(':entityId/:recordId')
  @ApiOperation({ summary: 'Update a record' })
  async update(
    @Param('entityId') entityId: string,
    @Param('recordId') recordId: string,
    @Body() data: Record<string, unknown>,
  ) {
    return { success: true, data: await this.dynamicData.update(entityId, recordId, data) };
  }

  @Delete(':entityId/:recordId')
  @ApiOperation({ summary: 'Delete a record' })
  async delete(@Param('entityId') entityId: string, @Param('recordId') recordId: string) {
    await this.dynamicData.delete(entityId, recordId);
    return { success: true, data: null };
  }

  // Admin: Sync table for an entity
  @Post(':entityId/sync')
  @ApiOperation({ summary: 'Sync (create/update) database table for entity' })
  async syncTable(@Param('entityId') entityId: string) {
    await this.dynamicData.syncTable(entityId);
    return { success: true, data: { synced: true } };
  }
}
