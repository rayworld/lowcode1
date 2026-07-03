import { Outlet, NavLink, useNavigate } from 'react-router';
import { useAuthStore } from '../stores/authStore';
import { ROUTES } from '../constants';
import { Button } from '@lowcode/ui';
import {
  LayoutDashboard,
  Database,
  FileText,
  Workflow,
  Settings,
  Shield,
  LogOut,
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string | null;
}

const navItems: NavItem[] = [
  { to: ROUTES.APPS, label: '应用列表', icon: LayoutDashboard, permission: 'app:read' },
];

const appNavItems: NavItem[] = [
  { to: 'designer', label: '页面设计器', icon: FileText, permission: 'page:read' },
  { to: 'data-model', label: '数据模型', icon: Database, permission: 'data:read' },
  { to: 'forms', label: '表单', icon: FileText, permission: 'page:read' },
  { to: 'workflows', label: '工作流', icon: Workflow, permission: 'workflow:read' },
  { to: 'settings', label: '设置', icon: Settings, permission: null },
];

function filterNavItems(items: NavItem[], hasPermission: (perm: string) => boolean): NavItem[] {
  return items.filter((item) => {
    // Items with null permission are always shown
    if (item.permission === null) return true;
    // Items without permission check are always shown
    if (!item.permission) return true;
    return hasPermission(item.permission);
  });
}

export function Layout() {
  const { user, logout } = useAuthStore();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  if (!user) {
    navigate(ROUTES.LOGIN, { replace: true });
    return null;
  }

  const pathParts = window.location.pathname.split('/');
  const appId = pathParts[2];

  const visibleNavItems = filterNavItems(navItems, hasPermission);
  const visibleAppItems = filterNavItems(appNavItems, hasPermission);
  const showAdmin = hasPermission('user:read');

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="flex w-60 flex-col border-r bg-card">
        <div className="flex h-14 items-center border-b px-4">
          <h1 className="text-lg font-bold tracking-tight">LowCode</h1>
          <span className="ml-2 rounded-md bg-primary/10 px-1.5 py-0.5 text-xs text-primary">
            Platform
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          {/* Main navigation */}
          <div className="mb-4 space-y-1">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              主菜单
            </p>
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}

            {/* Admin link - only for admin users */}
            {showAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`
                }
              >
                <Shield className="h-4 w-4" />
                系统管理
              </NavLink>
            )}
          </div>

          {/* App-specific navigation */}
          {appId && visibleAppItems.length > 0 && (
            <div className="space-y-1">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                应用设置
              </p>
              {visibleAppItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={`/apps/${appId}/${item.to}`}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    }`
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        {/* User section */}
        <div className="border-t p-3">
          <div className="mb-2 flex items-center gap-2 px-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
              {user.username[0].toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium">{user.username}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {user.role === 'super_admin' ? 'Admin' : user.role}
            </span>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            退出登录
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
