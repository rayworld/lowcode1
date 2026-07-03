import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Input, toast } from '@lowcode/ui';
import { Plus, FileText, Trash2, ExternalLink, Eye } from 'lucide-react';
import { get, post, del } from '../../lib/api';

interface PageItem {
  id: string;
  name: string;
  path: string;
  published: boolean;
  publishedVersion: number | null;
  updatedAt: string;
}

export function PagesIndexPage() {
  const { appId } = useParams<{ appId: string }>();
  const navigate = useNavigate();
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetchPages();
  }, [appId]);

  const fetchPages = async () => {
    if (!appId) return;
    setLoading(true);
    try {
      const res = await get<PageItem[]>(`applications/${appId}/pages`);
      if (res.success) setPages(res.data);
    } catch {
      toast({ title: '加载页面列表失败', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!appId || !newName.trim()) return;
    try {
      const res = await post<PageItem>(`applications/${appId}/pages`, {
        name: newName,
        path: `/${newName.toLowerCase().replace(/\s+/g, '-')}`,
      });
      if (res.success) {
        setPages((prev) => [...prev, res.data]);
        setShowCreate(false);
        setNewName('');
        toast({ title: '页面已创建', variant: 'success' });
        navigate(`/apps/${appId}/designer/${res.data.id}`);
      }
    } catch {
      toast({ title: '创建页面失败', variant: 'error' });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确认删除页面"${name}"？`)) return;
    try {
      await del(`applications/${appId}/pages/${id}`);
      setPages((prev) => prev.filter((p) => p.id !== id));
      toast({ title: '页面已删除', variant: 'success' });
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
          <h1 className="text-3xl font-bold tracking-tight">页面管理</h1>
          <p className="mt-1 text-muted-foreground">管理当前应用的页面</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" /> 新建页面
        </Button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setShowCreate(false)}>
          <div className="relative w-full max-w-md rounded-lg border bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-4 text-lg font-semibold">新建页面</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">页面名称</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  placeholder="我的页面"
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

      {pages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
          <FileText className="mb-3 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg text-muted-foreground">暂无页面</p>
          <p className="mt-1 text-sm text-muted-foreground">点击"新建页面"创建第一个页面</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page) => (
            <div key={page.id} className="group relative rounded-lg border bg-card p-5 shadow-sm transition-all hover:shadow-md">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary/60" />
                  <h3 className="font-semibold">{page.name}</h3>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{page.path}</span>
                {page.published && (
                  <span className="flex items-center gap-1 text-green-600">
                    <Eye className="h-3 w-3" /> v{page.publishedVersion}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="flex-1 rounded-md bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                  onClick={() => navigate(`/apps/${appId}/designer/${page.id}`)}
                >
                  编辑
                </button>
                <button
                  className="rounded-md p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  onClick={() => handleDelete(page.id, page.name)}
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
