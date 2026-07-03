import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { PrismaService } from '../../database/prisma.service';

/**
 * Permission guard that checks the authenticated user's role/permissions.
 *
 * Usage:
 * @UseGuards(JwtAuthGuard, PermissionGuard)
 * @RequirePermissions('page:write')
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // If no permissions are required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    // Super admin bypasses all permission checks
    if (user?.role === 'super_admin') {
      return true;
    }

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    // Get user's permissions from their role
    const permissions = await this.getUserPermissions(user.id, user.role);

    // Check if user has all required permissions
    const hasAllPermissions = requiredPermissions.every((perm) => permissions.includes(perm));

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Missing required permissions: ${requiredPermissions.join(', ')}`,
      );
    }

    return true;
  }

  private async getUserPermissions(userId: string, userRole: string): Promise<string[]> {
    // Predefined role permissions
    const rolePermissions: Record<string, string[]> = {
      super_admin: ['*'],
      admin: ['app:*', 'page:*', 'data:*', 'workflow:*', 'user:read', 'user:write'],
      developer: ['app:*', 'page:*', 'data:*', 'workflow:*'],
      business: ['page:read', 'data:read', 'workflow:read', 'workflow:approve'],
    };

    return rolePermissions[userRole] || ['page:read'];
  }
}
