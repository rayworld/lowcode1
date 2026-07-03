import { type ReactNode } from 'react';
import { useAuthStore } from '../stores/authStore';

interface PermissionGateProps {
  /** Permission string to check, e.g. "page:write" */
  permission?: string;
  /** Any of these permissions (OR) */
  anyPermission?: string[];
  /** All of these permissions (AND) */
  allPermissions?: string[];
  /** Show nothing or fallback when unauthorized */
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Component-level permission gate.
 * Hides children when user lacks the required permission.
 *
 * Usage:
 *   <PermissionGate permission="page:write">
 *     <Button>Edit</Button>
 *   </PermissionGate>
 */
export function PermissionGate({
  permission,
  anyPermission,
  allPermissions,
  fallback = null,
  children,
}: PermissionGateProps) {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const hasAnyPermission = useAuthStore((s) => s.hasAnyPermission);
  const hasAllPermissions = useAuthStore((s) => s.hasAllPermissions);

  let authorized = true;

  if (permission) {
    authorized = hasPermission(permission);
  } else if (anyPermission && anyPermission.length > 0) {
    authorized = hasAnyPermission(anyPermission);
  } else if (allPermissions && allPermissions.length > 0) {
    authorized = hasAllPermissions(allPermissions);
  }

  if (!authorized) return <>{fallback}</>;
  return <>{children}</>;
}

/**
 * Hook version of permission checking.
 *
 * Usage:
 *   const canEdit = usePermission('page:write');
 */
export function usePermission(permission: string): boolean {
  return useAuthStore((s) => s.hasPermission(permission));
}

export function useAnyPermission(permissions: string[]): boolean {
  return useAuthStore((s) => s.hasAnyPermission(permissions));
}
