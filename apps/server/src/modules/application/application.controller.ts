import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApplicationService } from './application.service';
import { TemplateService } from './template.service';

@ApiTags('Applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications')
export class ApplicationController {
  constructor(
    private readonly appService: ApplicationService,
    private readonly templateService: TemplateService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all applications for the current user' })
  async findAll() {
    return { success: true, data: await this.appService.findAll() };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get application by ID' })
  async findOne(@Param('id') id: string) {
    return { success: true, data: await this.appService.findOne(id) };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new application' })
  async create(
    @Body() dto: { name: string; description?: string },
    @CurrentUser('id') userId: string,
  ) {
    return { success: true, data: await this.appService.create(dto, userId) };
  }

  @Get('templates')
  @ApiOperation({ summary: 'List available application templates' })
  getTemplates() {
    return { success: true, data: this.templateService.getTemplates() };
  }

  @Post(':id/template/:name')
  @ApiOperation({ summary: 'Apply a template to an application' })
  async applyTemplate(@Param('id') id: string, @Param('name') name: string) {
    return await this.templateService.applyTemplate(id, name);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update application' })
  async update(@Param('id') id: string, @Body() dto: { name?: string; description?: string }) {
    return { success: true, data: await this.appService.update(id, dto) };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete application' })
  async delete(@Param('id') id: string) {
    await this.appService.delete(id);
    return { success: true, data: null };
  }
}
