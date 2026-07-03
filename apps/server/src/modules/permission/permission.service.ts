import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PermissionService {
  private readonly logger = new Logger(PermissionService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ===== Roles =====

  async findAll(applicationId: string) {
    return this.prisma.role.findMany({
      where: { applicationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async create(
    applicationId: string,
    dto: { name: string; description?: string; permissions?: Record<string, unknown> },
  ) {
    const permissions = dto.permissions ?? {
      pages: ['*'],
      actions: ['read'],
      dataScopes: { default: 'own' },
    };

    return this.prisma.role.create({
      data: {
        applicationId,
        name: dto.name,
        description: dto.description,
        permissions: permissions as Prisma.InputJsonValue,
      },
    });
  }

  async update(id: string, dto: Record<string, unknown>) {
    const role = await this.prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    return this.prisma.role.update({ where: { id }, data: dto });
  }

  async delete(id: string) {
    const role = await this.prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    if (role.isSystem) {
      throw new Error('Cannot delete system roles');
    }
    await this.prisma.role.delete({ where: { id } });
  }

  // ===== Users (platform-wide) =====

  async getUsers() {
    return this.prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserRole(userId: string, role: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const validRoles = ['super_admin', 'admin', 'developer', 'business'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role: ${role}. Must be one of: ${validRoles.join(', ')}`);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, username: true, email: true, role: true, updatedAt: true },
    });
  }

  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.role === 'super_admin') {
      throw new Error('Cannot delete super admin');
    }
    await this.prisma.application.deleteMany({ where: { userId } });
    await this.prisma.user.delete({ where: { id: userId } });
  }

  // ===== Permission Checks =====

  /**
   * Get effective permissions for a user
   */
  async getUserEffectivePermissions(userRole: string): Promise<string[]> {
    const rolePermissions: Record<string, string[]> = {
      super_admin: ['*'],
      admin: ['app:create', 'app:read', 'app:write', 'app:delete', 'page:*', 'data:*', 'workflow:*', 'user:read', 'user:write'],
      developer: ['app:read', 'app:write', 'page:*', 'data:*', 'workflow:*'],
      business: ['page:read', 'data:read', 'workflow:read', 'workflow:approve'],
    };

    return rolePermissions[userRole] || ['page:read'];
  }

  /**
   * Check if a user has a specific permission
   */
  async hasPermission(userRole: string, permission: string): Promise<boolean> {
    const permissions = await this.getUserEffectivePermissions(userRole);
    if (permissions.includes('*')) return true;
    return permissions.some((p) => {
      // Handle wildcard (e.g., 'page:*' matches 'page:read')
      if (p.endsWith(':*')) {
        const prefix = p.replace(':*', ':');
        return permission.startsWith(prefix);
      }
      return p === permission;
    });
  }
}
