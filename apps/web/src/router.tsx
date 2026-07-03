import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { AppListPage } from './pages/app/AppListPage';
import { PagesIndexPage } from './pages/pages/PagesIndexPage';
import { DesignerPage } from './pages/designer/DesignerPage';
import { DataModelPage } from './pages/data-model/DataModelPage';
import { FormBuilderPage } from './pages/form-builder/FormBuilderPage';
import { WorkflowsIndexPage } from './pages/workflow/WorkflowsIndexPage';
import { WorkflowDesignerPage } from './pages/workflow/WorkflowDesignerPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { AdminPage } from './pages/admin/AdminPage';

const routes: RouteObject[] = [
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/apps" replace /> },
      { path: 'apps', element: <AppListPage /> },
      { path: 'apps/:appId/designer', element: <PagesIndexPage /> },
      { path: 'apps/:appId/designer/:pageId', element: <DesignerPage /> },
      { path: 'apps/:appId/data-model', element: <DataModelPage /> },
      { path: 'apps/:appId/forms', element: <FormBuilderPage /> },
      { path: 'apps/:appId/workflows', element: <WorkflowsIndexPage /> },
      { path: 'apps/:appId/workflows/:workflowId', element: <WorkflowDesignerPage /> },
      { path: 'apps/:appId/settings', element: <SettingsPage /> },
      { path: 'admin', element: <AdminPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);

export { ROUTES } from './constants';
