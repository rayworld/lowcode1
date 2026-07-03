import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, toast } from '@lowcode/ui';
import { Plus, Settings, ExternalLink, Package, Users, Box, BookOpen, FileText } from 'lucide-react';
import { get, post } from '../../lib/api';
import type { Application, CreateApplicationDto } from '@lowcode/shared-types';

interface AppTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  entityCount: number;
  relationCount: number;
  pageCount: number;
  formCount: number;
  workflowCount: number;
}

const TEMPLATES: AppTemplate[] = [
  { id: 'blank', name: '空白应用', description: '从零开始创建', icon: <FileText className="h-6 w-6" />, entityCount: 0, relationCount: 0, pageCount: 0, formCount: 0, workflowCount: 0 },
  { id: 'orders', name: '订单管理', description: '客户、商品、订单及明细', icon: <Package className="h-6 w-6" />, entityCount: 4, relationCount: 3, pageCount: 4, formCount: 4, workflowCount: 4 },
  { id: 'customers', name: '客户管理', description: '客户与联系人', icon: <Users className="h-6 w-6" />, entityCount: 2, relationCount: 1, pageCount: 2, formCount: 2, workflowCount: 2 },
  { id: 'materials', name: '物料管理', description: '分类、供应商、库存', icon: <Box className="h-6 w-6" />, entityCount: 3, relationCount: 2, pageCount: 3, formCount: 3, workflowCount: 3 },
  { id: 'courses', name: '课程管理', description: '学生、课程、选课', icon: <BookOpen className="h-6 w-6" />, entityCount: 3, relationCount: 2, pageCount: 3, formCount: 3, workflowCount: 3 },
];

export function AppListPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAppName, setNewAppName] = useState('');
  const [newAppDesc, setNewAppDesc] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('blank');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = async () => {
    try {
      const res = await get<Application[]>('applications');
      if (res.success) setApps(res.data);
    } catch (err) {
      console.error('Failed to load apps', err);
    } finally {
      setLoading(false);
    }
  };

  const createApp = async () => {
    if (!newAppName.trim()) return;
    setCreating(true);
    try {
      const res = await post<Application>('applications', {
        name: newAppName,
        description: newAppDesc,
      } satisfies CreateApplicationDto);
      if (res.success) {
        // Apply template if not blank
        if (selectedTemplate !== 'blank') {
          try {
            await post(`applications/${res.data.id}/template/${selectedTemplate}`);
          } catch {
            // Template seeding is best-effort
          }
        }
        setApps((prev) => [...prev, res.data]);
        setModalOpen(false);
        setNewAppName('');
        setNewAppDesc('');
        setSelectedTemplate('blank');
        toast({ title: '应用已创建', variant: 'success' });
      }
    } catch (err) {
      console.error('Failed to create app', err);
    } finally {
      setCreating(false);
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
          <h1 className="text-3xl font-bold tracking-tight">应用列表</h1>
          <p className="mt-1 text-muted-foreground">
            管理您的低代码应用
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          新建应用
        </Button>

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setModalOpen(false)}>
            <div className="relative w-full max-w-2xl rounded-lg border bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
              <h2 className="mb-4 text-lg font-semibold">创建应用</h2>

              {/* Template selection */}
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-muted-foreground">选择模板</label>
                <div className="grid grid-cols-3 gap-2">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => { setSelectedTemplate(tpl.id); if (tpl.id !== 'blank') setNewAppName(tpl.name); }}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-sm transition-all hover:shadow-sm ${
                        selectedTemplate === tpl.id ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:border-muted-foreground/30'
                      }`}
                    >
                      <span className={selectedTemplate === tpl.id ? 'text-primary' : 'text-muted-foreground'}>{tpl.icon}</span>
                      <span className="font-medium">{tpl.name}</span>
                      <span className="text-[10px] text-muted-foreground">{tpl.entityCount}实体 {tpl.relationCount}关系 {tpl.pageCount}页面 {tpl.formCount}表单 {tpl.workflowCount}流程</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium">应用名称</label>
                  <input
                    value={newAppName}
                    onChange={(e) => setNewAppName(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                    placeholder="我的应用"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">描述（可选）</label>
                  <textarea
                    className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
                    value={newAppDesc}
                    onChange={(e) => setNewAppDesc(e.target.value)}
                    placeholder="应用描述"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button onClick={() => setModalOpen(false)} className="inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium hover:bg-accent">取消</button>
                  <button
                    onClick={createApp}
                    disabled={creating || !newAppName.trim()}
                    className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50 px-4 py-2 text-sm font-medium"
                  >
                    {creating ? '创建中...' : '创建'}
                  </button>
                </div>
              </div>

              <button onClick={() => setModalOpen(false)} className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {apps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12">
          <p className="text-lg text-muted-foreground">暂无应用</p>
          <p className="mt-1 text-sm text-muted-foreground">创建您的第一个应用开始使用</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <div
              key={app.id}
              className="group cursor-pointer rounded-lg border bg-card p-6 shadow-sm transition-all hover:shadow-md"
              onClick={() => navigate(`/apps/${app.id}/designer`)}
            >
              <div className="mb-2 flex items-start justify-between">
                <h3 className="font-semibold">{app.name}</h3>
                <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              {app.description && (
                <p className="mb-4 text-sm text-muted-foreground line-clamp-2">{app.description}</p>
              )}
              <div className="flex gap-2">
                <span
                  className="cursor-pointer rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground hover:bg-accent"
                  onClick={(e) => { e.stopPropagation(); navigate(`/apps/${app.id}/designer`); }}
                >
                  页面设计
                </span>
                <span
                  className="cursor-pointer rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground hover:bg-accent"
                  onClick={(e) => { e.stopPropagation(); navigate(`/apps/${app.id}/data-model`); }}
                >
                  数据模型
                </span>
                <span
                  className="cursor-pointer rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground hover:bg-accent"
                  onClick={(e) => { e.stopPropagation(); navigate(`/apps/${app.id}/workflows`); }}
                >
                  工作流
                </span>
                <span
                  className="cursor-pointer rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground hover:bg-accent"
                  onClick={(e) => { e.stopPropagation(); navigate(`/apps/${app.id}/settings`); }}
                >
                  <Settings className="mr-1 inline h-3 w-3" />
                  设置
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
