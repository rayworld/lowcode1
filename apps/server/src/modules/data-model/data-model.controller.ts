import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DataModelService } from './data-model.service';

@ApiTags('Data Model')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications/:appId/data-model')
export class DataModelController {
  constructor(private readonly dataModelService: DataModelService) {}

  // Entities
  @Get('entities')
  @ApiOperation({ summary: 'List all entities' })
  async getEntities(@Param('appId') appId: string) {
    return { success: true, data: await this.dataModelService.getEntities(appId) };
  }

  @Post('entities')
  @ApiOperation({ summary: 'Create an entity' })
  async createEntity(@Param('appId') appId: string, @Body() dto: { name: string; description?: string }) {
    return { success: true, data: await this.dataModelService.createEntity(appId, dto) };
  }

  @Patch('entities/:entityId')
  @ApiOperation({ summary: 'Update an entity' })
  async updateEntity(@Param('entityId') entityId: string, @Body() dto: Record<string, unknown>) {
    return { success: true, data: await this.dataModelService.updateEntity(entityId, dto) };
  }

  @Delete('entities/:entityId')
  @ApiOperation({ summary: 'Delete an entity' })
  async deleteEntity(@Param('entityId') entityId: string) {
    await this.dataModelService.deleteEntity(entityId);
    return { success: true, data: null };
  }

  // Fields
  @Get('entities/:entityId/fields')
  @ApiOperation({ summary: 'List fields for an entity' })
  async getFields(@Param('entityId') entityId: string) {
    return { success: true, data: await this.dataModelService.getFields(entityId) };
  }

  @Post('entities/:entityId/fields')
  @ApiOperation({ summary: 'Add a field to an entity' })
  async createField(@Param('entityId') entityId: string, @Body() dto: Record<string, unknown>) {
    return { success: true, data: await this.dataModelService.createField(entityId, dto) };
  }

  @Patch('fields/:fieldId')
  @ApiOperation({ summary: 'Update a field' })
  async updateField(@Param('fieldId') fieldId: string, @Body() dto: Record<string, unknown>) {
    return { success: true, data: await this.dataModelService.updateField(fieldId, dto) };
  }

  @Delete('fields/:fieldId')
  @ApiOperation({ summary: 'Delete a field' })
  async deleteField(@Param('fieldId') fieldId: string) {
    await this.dataModelService.deleteField(fieldId);
    return { success: true, data: null };
  }

  // Relations
  @Post('relations')
  @ApiOperation({ summary: 'Create a relation between entities' })
  async createRelation(@Body() dto: { sourceEntityId: string; targetEntityId: string; type: string }) {
    return { success: true, data: await this.dataModelService.createRelation(dto) };
  }

  @Delete('relations/:relationId')
  @ApiOperation({ summary: 'Delete a relation' })
  async deleteRelation(@Param('relationId') relationId: string) {
    await this.dataModelService.deleteRelation(relationId);
    return { success: true, data: null };
  }
}
