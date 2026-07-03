import { useState, useCallback } from 'react';
import { get, post, patch, del } from '../../lib/api';
import { useDesignerStore } from '@lowcode/designer-core';
import { toast } from '@lowcode/ui';

interface PageData {
  id: string;
  name: string;
  path: string;
  config: Record<string, unknown>;
  published: boolean;
  publishedVersion: number | null;
}

interface PageVersion {
  id: string;
  version: number;
  published: boolean;
  createdAt: string;
}

export function usePageSave(appId: string | undefined) {
  const [pageId, setPageId] = useState<string | null>(null);
  const [pageName, setPageName] = useState('未命名页面');
  const [versions, setVersions] = useState<PageVersion[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [publishedVersion, setPublishedVersion] = useState<number | null>(null);

  const rootId = useDesignerStore((s) => s.rootId);
  const nodes = useDesignerStore((s) => s.nodes);

  const getPageConfig = useCallback(() => {
    return { rootId, nodes };
  }, [rootId, nodes]);

  // Load a page from the server
  const loadPage = useCallback(async (id: string) => {
    try {
      const res = await get<PageData>(`applications/${appId}/pages/${id}`);
      if (res.success) {
        setPageId(res.data.id);
        setPageName(res.data.name);
        setIsPublished(res.data.published);
        setPublishedVersion(res.data.publishedVersion);

        // Restore component tree to the store
        const config = res.data.config as { rootId: string; nodes: Record<string, any> };
        if (config?.rootId && config?.nodes) {
          const store = useDesignerStore.getState();
          // Clear existing and load
          store.nodes = {};
          store.rootId = config.rootId;
          Object.entries(config.nodes).forEach(([id, node]) => {
            store.nodes[id] = node;
          });
        }
      }
    } catch {
      toast({ title: '加载页面失败', variant: 'error' });
    }
  }, [appId]);

  // Reset the designer store to empty
  const resetDesigner = useCallback(() => {
    const store = useDesignerStore.getState();
    store.nodes = {};
    store.rootId = null;
  }, []);

  // Create a new page
  const createPage = useCallback(async (name: string) => {
    if (!appId) return null;
    try {
      const config = getPageConfig();
      const res = await post<PageData>(`applications/${appId}/pages`, {
        name,
        path: `/${name.toLowerCase().replace(/\s+/g, '-')}`,
        config,
      });
      if (res.success) {
        setPageId(res.data.id);
        setPageName(res.data.name);
        toast({ title: '页面已创建', variant: 'success' });
        return res.data.id;
      }
    } catch {
      toast({ title: '创建页面失败', variant: 'error' });
    }
    return null;
  }, [appId, getPageConfig]);

  // Save current state
  const savePage = useCallback(async () => {
    if (!appId || !pageId) {
      toast({ title: '请先创建页面', variant: 'warning' });
      return;
    }
    setIsSaving(true);
    try {
      const config = getPageConfig();
      const res = await patch<PageData>(`applications/${appId}/pages/${pageId}`, { config });
      if (res.success) {
        toast({ title: '页面已保存', variant: 'success' });
        // Reload version list
        const verRes = await get<PageVersion[]>(`applications/${appId}/pages/${pageId}/versions`);
        if (verRes.success) setVersions(verRes.data);
      }
    } catch {
      toast({ title: '保存页面失败', variant: 'error' });
    } finally {
      setIsSaving(false);
    }
  }, [appId, pageId, getPageConfig]);

  // Load versions
  const loadVersions = useCallback(async () => {
    if (!appId || !pageId) return;
    try {
      const res = await get<PageVersion[]>(`applications/${appId}/pages/${pageId}/versions`);
      if (res.success) setVersions(res.data);
    } catch {
      // Silently fail
    }
  }, [appId, pageId]);

  // Delete a page
  const deletePage = useCallback(async (id: string) => {
    if (!appId) return false;
    try {
      const res = await del(`applications/${appId}/pages/${id}`);
      if (res.success) {
        if (pageId === id) {
          setPageId(null);
          setPageName('未命名页面');
          setIsPublished(false);
          setPublishedVersion(null);
          setVersions([]);
          resetDesigner();
        }
        toast({ title: '页面已删除', variant: 'success' });
        return true;
      }
    } catch {
      toast({ title: '删除页面失败', variant: 'error' });
    }
    return false;
  }, [appId, pageId, resetDesigner]);

  // Publish a version
  const publishVersion = useCallback(async (version: number) => {
    if (!appId || !pageId) return;
    try {
      const res = await post<PageData>(
        `applications/${appId}/pages/${pageId}/publish/${version}`,
      );
      if (res.success) {
        setIsPublished(true);
        setPublishedVersion(version);
        toast({ title: `版本 ${version} 已发布`, variant: 'success' });
      }
    } catch {
      toast({ title: '发布失败', variant: 'error' });
    }
  }, [appId, pageId]);

  return {
    pageId,
    pageName,
    setPageName,
    versions,
    isSaving,
    isPublished,
    publishedVersion,
    loadPage,
    createPage,
    savePage,
    loadVersions,
    publishVersion,
    deletePage,
    resetDesigner,
  };
}
