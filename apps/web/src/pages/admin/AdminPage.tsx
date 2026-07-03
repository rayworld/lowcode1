import { useEffect, useState, useCallback } from 'react';
import {
  Button, Input, Tabs, TabsContent, TabsList, TabsTrigger,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue, toast, cn,
} from '@lowcode/ui';
import { get, patch, del } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { Shield, Users, UserCog, Trash2, Search } from 'lucide-react';

interface PlatformUser {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

const ROLE_OPTIONS = [
  { value: 'super_admin', label: '超级管理员', color: 'text-red-600 bg-red-50 border-red-200' },
  { value: 'admin', label: '管理员', color: 'text-orange-600 bg-orange-50 border-orange-200' },
  { value: 'developer', label: '开发者', color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { value: 'business', label: '业务用户', color: 'text-green-600 bg-green-50 border-green-200' },
];

export function AdminPage() {
  const { user: currentUser, hasPermission } = useAuthStore();
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<PlatformUser | null>(null);
  const [newRole, setNewRole] = useState('');
  const [showRoleModal, setShowRoleModal] = useState(false);

  const canManageUsers = hasPermission('user:write');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await get<PlatformUser[]>('admin/users');
      if (res.success) setUsers(res.data);
    } catch {
      // Fallback to auth store user
      if (currentUser) {
        setUsers([currentUser as unknown as PlatformUser]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async () => {
    if (!editingUser || !newRole) return;
    try {
      const res = await patch<PlatformUser>(`admin/users/${editingUser.id}/role`, { role: newRole });
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === editingUser.id ? { ...u, role: res.data.role } : u)),
        );
        toast({ title: `已更新 ${editingUser.username} 的角色`, variant: 'success' });
        setShowRoleModal(false);
      }
    } catch {
      toast({ title: '更新角色失败', variant: 'error' });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('确定要删除此用户吗？')) return;
    try {
      await del(`admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      toast({ title: '用户已删除', variant: 'success' });
    } catch {
      toast({ title: '删除用户失败', variant: 'error' });
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">平台管理</h1>
        <p className="mt-1 text-muted-foreground">
          管理用户、角色和平台设置
        </p>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users" className="gap-2">
            <Users className="h-4 w-4" /> 用户
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-2">
            <Shield className="h-4 w-4" /> 角色与权限
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2">
            <UserCog className="h-4 w-4" /> 审计日志
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="mt-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索用户..."
                className="pl-9"
              />
            </div>
            <span className="text-sm text-muted-foreground">
              {users.length} 个用户
            </span>
          </div>

          {loading ? (
            <p className="py-8 text-center text-muted-foreground">加载用户中...</p>
          ) : (
            <div className="space-y-2">
              {filteredUsers.map((u) => {
                const roleInfo = ROLE_OPTIONS.find((r) => r.value === u.role);
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-lg border bg-card p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {u.username[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{u.username}</p>
                        <p className="text-sm text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-xs font-medium',
                          roleInfo?.color || 'bg-gray-100 text-gray-700 border-gray-200',
                        )}
                      >
                        {roleInfo?.label || u.role}
                      </span>
                      {canManageUsers && u.role !== 'super_admin' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => {
                              setEditingUser(u);
                              setNewRole(u.role);
                              setShowRoleModal(true);
                            }}
                          >
                            更改角色
                          </Button>
                          {u.id !== currentUser?.id && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteUser(u.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Roles Tab */}
        <TabsContent value="roles" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2">
            {ROLE_OPTIONS.map((role) => (
              <div key={role.value} className="rounded-lg border bg-card p-6">
                <div className="mb-3 flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  <h3 className="font-semibold">{role.label}</h3>
                  <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-medium', role.color)}>
                    {role.value}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">权限：</p>
                  {role.value === 'super_admin' && (
                    <p className="text-sm">完全访问所有功能</p>
                  )}
                  {role.value === 'admin' && (
                    <ul className="list-inside list-disc text-sm text-muted-foreground">
                      <li>管理应用和页面</li>
                      <li>管理用户和角色</li>
                      <li>数据模型完全控制</li>
                      <li>工作流管理和审批</li>
                    </ul>
                  )}
                  {role.value === 'developer' && (
                    <ul className="list-inside list-disc text-sm text-muted-foreground">
                      <li>创建和编辑应用</li>
                      <li>设计页面和表单</li>
                      <li>配置数据模型</li>
                      <li>构建工作流</li>
                    </ul>
                  )}
                  {role.value === 'business' && (
                    <ul className="list-inside list-disc text-sm text-muted-foreground">
                      <li>查看页面和数据</li>
                      <li>提交和审批工作流</li>
                      <li>大多数功能只读访问</li>
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Audit Tab */}
        <TabsContent value="audit" className="mt-6">
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
            <UserCog className="mb-3 h-12 w-12 text-muted-foreground/50" />
            <p className="text-lg text-muted-foreground">审计日志</p>
            <p className="mt-1 text-sm text-muted-foreground">
              完整的操作历史将在此显示
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Role change modal */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setShowRoleModal(false)}>
          <div className="relative w-full max-w-lg rounded-lg border bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col space-y-1.5 mb-4">
              <h2 className="text-lg font-semibold">更改用户角色</h2>
            </div>
            <div className="space-y-4">
              {editingUser && (
                <div className="flex items-center gap-3 rounded-md bg-muted p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold">
                    {editingUser.username[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium">{editingUser.username}</p>
                    <p className="text-sm text-muted-foreground">{editingUser.email}</p>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium">新角色</label>
                <Select value={newRole} onValueChange={setNewRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setShowRoleModal(false)}>取消</Button>
                <Button onClick={handleRoleChange}>更新角色</Button>
              </div>
            </div>
            <button onClick={() => setShowRoleModal(false)} className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
