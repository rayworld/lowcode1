import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PageService } from './page.service';

@ApiTags('Pages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications/:appId/pages')
export class PageController {
  constructor(private readonly pageService: PageService) {}

  @Get()
  @ApiOperation({ summary: 'List all pages' })
  async findAll(@Param('appId') appId: string) {
    return { success: true, data: await this.pageService.findAll(appId) };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get page by ID' })
  async findOne(@Param('id') id: string) {
    return { success: true, data: await this.pageService.findOne(id) };
  }

  @Post()
  @ApiOperation({ summary: 'Create a page' })
  async create(@Param('appId') appId: string, @Body() dto: { name: string; path: string; config?: Record<string, unknown> }) {
    return { success: true, data: await this.pageService.create(appId, dto) };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update page config (auto-creates version snapshot)' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return { success: true, data: await this.pageService.update(id, dto) };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete page and all versions' })
  async delete(@Param('id') id: string) {
    await this.pageService.delete(id);
    return { success: true, data: null };
  }

  // --- Version Management ---

  @Get(':id/versions')
  @ApiOperation({ summary: 'List all versions of a page' })
  async getVersions(@Param('id') id: string) {
    return { success: true, data: await this.pageService.getVersions(id) };
  }

  @Get(':id/versions/:version')
  @ApiOperation({ summary: 'Get a specific version' })
  async getVersion(@Param('id') id: string, @Param('version') version: string) {
    return { success: true, data: await this.pageService.getVersion(id, parseInt(version)) };
  }

  @Post(':id/publish/:version')
  @ApiOperation({ summary: 'Publish a specific version' })
  async publishVersion(@Param('id') id: string, @Param('version') version: string) {
    return { success: true, data: await this.pageService.publishVersion(id, parseInt(version)) };
  }

  @Post(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish the page' })
  async unpublish(@Param('id') id: string) {
    return { success: true, data: await this.pageService.unpublish(id) };
  }
}
