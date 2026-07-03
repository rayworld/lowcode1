import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Input, Label, Separator, Tabs, TabsContent, TabsList, TabsTrigger, toast, cn } from '@lowcode/ui';
import { get, patch, del } from '../../lib/api';

export function SettingsPage() {
  const { appId } = useParams<{ appId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  useEffect(() => {
    loadApp();
  }, [appId]);

  const loadApp = async () => {
    if (!appId) return;
    setLoading(true);
    try {
      const res = await get<{ name: string; description: string | null }>(`applications/${appId}`);
      if (res.success) {
        setName(res.data.name);
        setDescription(res.data.description || '');
      }
    } catch {
      toast({ title: '加载应用信息失败', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!appId || !name.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await patch<{ name: string; description: string | null }>(`applications/${appId}`, {
        name,
        description: description || null,
      });
      if (res.success) {
        setFeedback({ type: 'success', msg: '设置已保存' });
        setTimeout(() => setFeedback(null), 3000);
      }
    } catch (err) {
      setFeedback({ type: 'error', msg: '保存失败' });
      setTimeout(() => setFeedback(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!appId) return;
    if (!confirm(`确认删除应用"${name}"？此操作不可恢复，将永久移除所有关联数据。`)) return;
    try {
      await del(`applications/${appId}`);
      toast({ title: '应用已删除', variant: 'success' });
      navigate('/apps', { replace: true });
    } catch {
      toast({ title: '删除失败', variant: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">应用设置</h1>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">常规</TabsTrigger>
          <TabsTrigger value="deploy">部署</TabsTrigger>
          <TabsTrigger value="api">API 密钥</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="app-name">应用名称</Label>
              <Input
                id="app-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="app-desc">描述</Label>
              <textarea
                id="app-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                placeholder="应用描述"
              />
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? '保存中...' : '保存更改'}
              </Button>
              {feedback && (
                <span className={cn('text-sm font-medium', feedback.type === 'success' ? 'text-green-600' : 'text-red-600')}>
                  {feedback.msg}
                </span>
              )}
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-destructive">危险操作</h3>
            <p className="text-xs text-muted-foreground">
              删除此应用将永久移除所有关联数据（页面、数据模型、表单、工作流等）。
            </p>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              删除应用
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="deploy" className="mt-6">
          <p className="text-sm text-muted-foreground">部署设置即将推出。</p>
        </TabsContent>

        <TabsContent value="api" className="mt-6">
          <p className="text-sm text-muted-foreground">API 密钥管理即将推出。</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
