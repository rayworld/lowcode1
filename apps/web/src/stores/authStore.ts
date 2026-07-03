import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@lowcode/shared-types';

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  permissions: string[];
  setAuth: (token: string, user: User) => void;
  setPermissions: (permissions: string[]) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

/**
 * Predefined permission sets per role
 */
const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: ['*'],
  admin: [
    'app:create', 'app:read', 'app:write', 'app:delete',
    'page:create', 'page:read', 'page:write', 'page:delete', 'page:publish',
    'data:create', 'data:read', 'data:write', 'data:delete',
    'workflow:create', 'workflow:read', 'workflow:write', 'workflow:delete', 'workflow:approve',
    'user:read', 'user:write',
  ],
  developer: [
    'app:create', 'app:read', 'app:write',
    'page:create', 'page:read', 'page:write',
    'data:create', 'data:read', 'data:write',
    'workflow:create', 'workflow:read', 'workflow:write',
  ],
  business: [
    'page:read',
    'data:read',
    'workflow:read', 'workflow:approve',
  ],
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      permissions: [],

      setAuth: (token, user) => {
        localStorage.setItem('token', token);
        // Derive permissions from user role
        const permissions = ROLE_PERMISSIONS[user.role] || ['page:read'];
        set({ token, user, isAuthenticated: true, permissions });
      },

      setPermissions: (permissions) => {
        set({ permissions });
      },

      logout: () => {
        localStorage.removeItem('token');
        set({ token: null, user: null, isAuthenticated: false, permissions: [] });
      },

      /**
       * Check if user has a specific permission.
       * Supports wildcards: 'page:*' matches 'page:read', 'page:write', etc.
       */
      hasPermission: (permission: string) => {
        const { permissions, user } = get();
        if (!user) return false;

        // Super admin has all permissions
        if (permissions.includes('*')) return true;

        return permissions.some((p) => {
          if (p === '*') return true;
          if (p.endsWith(':*')) {
            const prefix = p.replace(':*', ':');
            return permission.startsWith(prefix);
          }
          return p === permission;
        });
      },

      hasAnyPermission: (perms: string[]) => {
        return perms.some((p) => get().hasPermission(p));
      },

      hasAllPermissions: (perms: string[]) => {
        return perms.every((p) => get().hasPermission(p));
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        permissions: state.permissions,
      }),
    },
  ),
);
