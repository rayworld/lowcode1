import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Input, toast } from '@lowcode/ui';
import { Plus, Workflow, Trash2, ExternalLink } from 'lucide-react';
import { get, post, del } from '../../lib/api';

interface WorkflowItem {
  id: string;
  name: string;
  published: boolean;
  updatedAt: string;
}

export function WorkflowsIndexPage() {
  const { appId } = useParams<{ appId: string }>();
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetchWorkflows();
  }, [appId]);

  const fetchWorkflows = async () => {
    if (!appId) return;
    setLoading(true);
    try {
      const res = await get<WorkflowItem[]>(`applications/${appId}/workflows`);
      if (res.success) setWorkflows(res.data);
    } catch {
      toast({ title: '加载工作流列表失败', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!appId || !newName.trim()) return;
    try {
      const res = await post<WorkflowItem>(`applications/${appId}/workflows`, {
        name: newName,
      });
      if (res.success) {
        setWorkflows((prev) => [...prev, res.data]);
        setShowCreate(false);
        setNewName('');
        toast({ title: '工作流已创建', variant: 'success' });
        navigate(`/apps/${appId}/workflows/${res.data.id}`);
      }
    } catch {
      toast({ title: '创建工作流失败', variant: 'error' });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确认删除工作流"${name}"？`)) return;
    try {
      await del(`applications/${appId}/workflows/${id}`);
      setWorkflows((prev) => prev.filter((w) => w.id !== id));
      toast({ title: '工作流已删除', variant: 'success' });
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
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">工作流管理</h1>
          <p className="mt-1 text-muted-foreground">管理当前应用的工作流</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" /> 新建工作流
        </Button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setShowCreate(false)}>
          <div className="relative w-full max-w-md rounded-lg border bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-4 text-lg font-semibold">新建工作流</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">工作流名称</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  placeholder="我的工作流"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowCreate(false)} className="inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium hover:bg-accent">取消</button>
                <button onClick={handleCreate} className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 px-4 py-2 text-sm font-medium">创建</button>
              </div>
            </div>
            <button onClick={() => setShowCreate(false)} className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>
      )}

      {workflows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
          <Workflow className="mb-3 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg text-muted-foreground">暂无工作流</p>
          <p className="mt-1 text-sm text-muted-foreground">点击"新建工作流"创建第一个工作流</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {workflows.map((wf) => (
            <div key={wf.id} className="group relative rounded-lg border bg-card p-5 shadow-sm transition-all hover:shadow-md">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Workflow className="h-5 w-5 text-primary/60" />
                  <h3 className="font-semibold">{wf.name}</h3>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                {wf.published ? (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-700">已发布</span>
                ) : (
                  <span className="rounded-full bg-muted px-2 py-0.5">草稿</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="flex-1 rounded-md bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                  onClick={() => navigate(`/apps/${appId}/workflows/${wf.id}`)}
                >
                  编辑
                </button>
                <button
                  className="rounded-md p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  onClick={() => handleDelete(wf.id, wf.name)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
