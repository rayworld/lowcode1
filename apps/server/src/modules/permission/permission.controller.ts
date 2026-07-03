import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { PermissionService } from './permission.service';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller()
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  // ===== Roles (app-scoped) =====

  @Get('applications/:appId/roles')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermissions('page:read')
  @ApiOperation({ summary: 'List all roles for an application' })
  async findAll(@Param('appId') appId: string) {
    return { success: true, data: await this.permissionService.findAll(appId) };
  }

  @Get('applications/:appId/roles/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get role by ID' })
  async findOne(@Param('id') id: string) {
    return { success: true, data: await this.permissionService.findOne(id) };
  }

  @Post('applications/:appId/roles')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermissions('user:write')
  @ApiOperation({ summary: 'Create a role' })
  async create(
    @Param('appId') appId: string,
    @Body() dto: { name: string; description?: string; permissions?: Record<string, unknown> },
  ) {
    return { success: true, data: await this.permissionService.create(appId, dto) };
  }

  @Patch('applications/:appId/roles/:id')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermissions('user:write')
  @ApiOperation({ summary: 'Update role' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return { success: true, data: await this.permissionService.update(id, dto) };
  }

  @Delete('applications/:appId/roles/:id')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermissions('user:write')
  @ApiOperation({ summary: 'Delete role' })
  async delete(@Param('id') id: string) {
    await this.permissionService.delete(id);
    return { success: true, data: null };
  }

  // ===== Users (platform-wide) =====

  @Get('admin/users')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermissions('user:read')
  @ApiOperation({ summary: 'List all platform users' })
  async getUsers() {
    return { success: true, data: await this.permissionService.getUsers() };
  }

  @Patch('admin/users/:id/role')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermissions('user:write')
  @ApiOperation({ summary: 'Update user role' })
  async updateUserRole(@Param('id') id: string, @Body() dto: { role: string }) {
    return { success: true, data: await this.permissionService.updateUserRole(id, dto.role) };
  }

  @Delete('admin/users/:id')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermissions('user:write')
  @ApiOperation({ summary: 'Delete user' })
  async deleteUser(@Param('id') id: string) {
    await this.permissionService.deleteUser(id);
    return { success: true, data: null };
  }

  // ===== Current User Permissions =====

  @Get('me/permissions')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user permissions' })
  async getMyPermissions(@Param('appId') _appId: string) {
    // The user's permissions are determined by their role
    // In a real app, this would check app-specific roles
    return { success: true, data: { permissions: ['*'] } };
  }
}
