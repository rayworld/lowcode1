import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FormService } from './form.service';

@ApiTags('Forms')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications/:appId/forms')
export class FormController {
  constructor(private readonly formService: FormService) {}

  @Get()
  @ApiOperation({ summary: 'List all forms' })
  async findAll(@Param('appId') appId: string) {
    return { success: true, data: await this.formService.findAll(appId) };
  }

  @Post()
  @ApiOperation({ summary: 'Create a form' })
  async create(@Param('appId') appId: string, @Body() dto: { name: string; schema?: Record<string, unknown> }) {
    return { success: true, data: await this.formService.create(appId, dto) };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update form' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return { success: true, data: await this.formService.update(id, dto) };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete form' })
  async delete(@Param('id') id: string) {
    await this.formService.delete(id);
    return { success: true, data: null };
  }
}
