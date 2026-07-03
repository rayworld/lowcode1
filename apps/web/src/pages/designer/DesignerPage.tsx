import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { DnDEngine, useDesignerStore, ComponentRegistry } from '@lowcode/designer-core';
import { Button, Separator, Input, toast, cn } from '@lowcode/ui';
import { Undo2, Redo2, Save, Eye, Monitor, Tablet, Smartphone, History, Globe, Check, Loader2, X, FileText, Trash2, ChevronRight, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { get } from '../../lib/api';
import { ComponentPanel } from './components/ComponentPanel';
import { Canvas } from './components/Canvas';
import { PropertiesPanel } from './components/PropertiesPanel';
import { usePageSave } from './usePageSave';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';

export function DesignerPage() {
  const { appId, pageId: urlPageId } = useParams<{ appId: string; pageId: string }>();
  const rootId = useDesignerStore((s) => s.rootId);
  const nodes = useDesignerStore((s) => s.nodes);
  const addComponent = useDesignerStore((s) => s.addComponent);
  const undo = useDesignerStore((s) => s.undo);
  const redo = useDesignerStore((s) => s.redo);

  const {
    pageId, pageName, setPageName,
    versions, isSaving, isPublished, publishedVersion,
    createPage, savePage, loadVersions, publishVersion,
    deletePage, loadPage, resetDesigner,
  } = usePageSave(appId);

  const [pages, setPages] = useState<{ id: string; name: string; updatedAt: string }[]>([]);
  const [pagesLoading, setPagesLoading] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [showPageList, setShowPageList] = useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  // Load page from URL param on mount
  useEffect(() => {
    if (urlPageId) {
      loadPage(urlPageId);
    }
  }, [urlPageId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-create root container if canvas is empty (only when not loading a page)
  useEffect(() => {
    if (!rootId && !urlPageId) {
      addComponent({
        id: 'root-container',
        type: 'container',
        props: { className: '', padding: '24px' },
        children: [],
        parentId: null,
      });
    }
  }, [rootId, addComponent]);

  // Fetch page list
  const fetchPages = useCallback(async () => {
    if (!appId) return;
    setPagesLoading(true);
    try {
      const res = await get<{ id: string; name: string; updatedAt: string }[]>(`applications/${appId}/pages`);
      if (res.success) setPages(res.data);
    } catch {
      // silent
    } finally {
      setPagesLoading(false);
    }
  }, [appId]);

  // Load pages on mount
  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  // Refresh after create/delete
  useEffect(() => {
    if (pageId) fetchPages();
  }, [pageId, fetchPages]);

  // Load versions when modal opens
  useEffect(() => {
    if (showVersionModal) loadVersions();
  }, [showVersionModal, loadVersions]);

  const handleDragStart = useCallback((_event: DragStartEvent) => {}, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const componentType = active.data.current?.componentType as string;
      if (!componentType) return;

      const registry = ComponentRegistry.getInstance();
      const definition = registry.get(componentType);
      if (!definition) return;

      const targetId = over.id as string;
      const parentNode = nodes[targetId];
      const parentId = parentNode ? targetId : (rootId || 'root-container');

      addComponent({
        id: `node-${Date.now()}`,
        type: componentType,
        props: { ...definition.defaultProps },
        children: [],
        parentId,
      });

      toast({ title: `已添加 ${definition.name}`, variant: 'success' });
    },
    [addComponent, nodes, rootId],
  );

  const handleCreatePage = async () => {
    if (!newPageName.trim()) return;
    const id = await createPage(newPageName);
    if (id) {
      setShowNewPageModal(false);
      setNewPageName('');
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <header className="flex h-12 items-center justify-between border-b bg-card px-4">
        <div className="flex items-center gap-2">
          {/* Page switcher */}
          <div className="relative">
            <Button variant="ghost" size="sm" onClick={() => setShowPageList(!showPageList)} className="gap-1">
              <FileText className="h-4 w-4" />
              <span className="max-w-[120px] truncate">{pageId ? pageName : '选择页面'}</span>
              <ChevronRight className={`h-3 w-3 transition-transform ${showPageList ? 'rotate-90' : ''}`} />
            </Button>
            {showPageList && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowPageList(false)} />
                <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border bg-card shadow-lg">
                  <div className="max-h-64 overflow-y-auto p-1">
                    {pagesLoading ? (
                      <p className="px-3 py-4 text-center text-xs text-muted-foreground">加载中...</p>
                    ) : pages.length === 0 ? (
                      <p className="px-3 py-4 text-center text-xs text-muted-foreground">暂无页面</p>
                    ) : (
                      pages.map((p) => (
                        <div
                          key={p.id}
                          className={cn(
                            'group flex items-center gap-2 rounded-md px-3 py-2 text-sm cursor-pointer',
                            p.id === pageId ? 'bg-primary/10 text-primary' : 'hover:bg-accent',
                          )}
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          <span
                            className="flex-1 truncate"
                            onClick={() => {
                              loadPage(p.id);
                              setShowPageList(false);
                            }}
                          >
                            {p.name}
                          </span>
                          <button
                            className="shrink-0 opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`确认删除页面"${p.name}"？`)) {
                                deletePage(p.id);
                                setShowPageList(false);
                              }
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="border-t p-1">
                    <button
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                      onClick={() => { setShowNewPageModal(true); setShowPageList(false); }}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      新建页面
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Published badge */}
          {isPublished && publishedVersion && (
            <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
              <Check className="h-3 w-3" />
              v{publishedVersion}
            </span>
          )}

          <Separator orientation="vertical" className="mx-2 h-5" />

          <Button variant="ghost" size="icon" onClick={undo} title="撤销">
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={redo} title="重做">
            <Redo2 className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="mx-2 h-5" />

          <div className="flex rounded-md border">
            <Button variant="ghost" size="icon" className="rounded-none" title="桌面端">
              <Monitor className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-none border-x" title="平板端">
              <Tablet className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-none" title="手机端">
              <Smartphone className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Version history */}
          <Button variant="ghost" size="sm" disabled={!pageId} onClick={() => setShowVersionModal(true)}>
            <History className="mr-1.5 h-4 w-4" />
            版本历史
          </Button>

          {pageId && (
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => {
              if (confirm(`确认删除页面"${pageName}"？`)) {
                deletePage(pageId);
              }
            }}>
              <Trash2 className="mr-1.5 h-4 w-4" /> 删除
            </Button>
          )}

          {pageId ? (
            <Button size="sm" onClick={savePage} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-1.5 h-4 w-4" />
              )}
              {isSaving ? '保存中...' : '保存'}
            </Button>
          ) : (
            <Button size="sm" onClick={() => setShowNewPageModal(true)}>
              创建页面
            </Button>
          )}
        </div>
      </header>

      {/* Version history modal */}
      {showVersionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setShowVersionModal(false)}>
          <div className="relative w-full max-w-md rounded-lg border bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col space-y-1.5 mb-4">
              <h2 className="text-lg font-semibold">版本历史</h2>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {versions.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">暂无版本。保存以创建第一个版本。</p>
              ) : (
                versions.map((ver) => (
                  <div key={ver.id} className={cn('flex items-center justify-between rounded-md border p-3', ver.published && 'border-green-200 bg-green-50')}>
                    <div>
                      <p className="text-sm font-medium">
                        Version {ver.version}
                        {ver.published && <span className="ml-2 inline-flex items-center gap-1 text-xs text-green-600"><Globe className="h-3 w-3" /> 已发布</span>}
                      </p>
                      <p className="text-xs text-muted-foreground">{new Date(ver.createdAt).toLocaleString()}</p>
                    </div>
                    {!ver.published && (
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => publishVersion(ver.version)}>
                        <Globe className="mr-1 h-3 w-3" /> 发布
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
            <button onClick={() => setShowVersionModal(false)} className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* New page modal */}
      {showNewPageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => { setShowNewPageModal(false); setNewPageName(''); }}>
          <div className="relative w-full max-w-lg rounded-lg border bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col space-y-1.5 mb-4">
              <h2 className="text-lg font-semibold">{pageId ? '预览' : '创建页面'}</h2>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">页面名称</label>
                <input
                  value={newPageName || pageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  placeholder="我的页面"
                  onKeyDown={(e) => e.key === 'Enter' && !pageId && handleCreatePage()}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => { setShowNewPageModal(false); setNewPageName(''); }} className="inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium hover:bg-accent">取消</button>
                {!pageId && <button onClick={handleCreatePage} className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow hover:bg-primary/90 px-4 py-2 text-sm font-medium">创建并保存</button>}
              </div>
            </div>
            <button onClick={() => { setShowNewPageModal(false); setNewPageName(''); }} className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Editor area */}
      <DnDEngine onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 overflow-hidden relative">
          {/* Left panel */}
          {leftPanelOpen ? (
            <div className="relative flex-shrink-0 w-64 border-r bg-card">
              <button
                onClick={() => setLeftPanelOpen(false)}
                className="absolute -right-3 top-1/2 z-10 flex h-8 w-6 -translate-y-1/2 items-center justify-center rounded-r-md border border-l-0 bg-card shadow-sm hover:bg-accent cursor-pointer"
                title="折叠组件面板"
              >
                <PanelLeftClose className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <ComponentPanel />
            </div>
          ) : (
            <button
              onClick={() => setLeftPanelOpen(true)}
              className="flex-shrink-0 flex items-center justify-center w-6 border-r bg-muted/30 hover:bg-accent transition-colors cursor-pointer"
              title="展开组件面板"
            >
              <PanelLeftOpen className="h-4 w-4 text-muted-foreground" />
            </button>
          )}

          <Canvas />

          {/* Right panel */}
          {rightPanelOpen ? (
            <div className="relative flex-shrink-0 w-80 border-l bg-card">
              <button
                onClick={() => setRightPanelOpen(false)}
                className="absolute -left-3 top-1/2 z-10 flex h-8 w-6 -translate-y-1/2 items-center justify-center rounded-l-md border border-r-0 bg-card shadow-sm hover:bg-accent cursor-pointer"
                title="折叠属性面板"
              >
                <PanelRightClose className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <PropertiesPanel />
            </div>
          ) : (
            <button
              onClick={() => setRightPanelOpen(true)}
              className="flex-shrink-0 flex items-center justify-center w-6 border-l bg-muted/30 hover:bg-accent transition-colors cursor-pointer"
              title="展开属性面板"
            >
              <PanelRightOpen className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </DnDEngine>
    </div>
  );
}
