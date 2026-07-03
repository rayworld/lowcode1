// Route path constants — separate file to avoid circular deps with router.tsx
export const ROUTES = {
  LOGIN: '/login',
  APPS: '/apps',
  DESIGNER: (appId: string) => `/apps/${appId}/designer`,
  DATA_MODEL: (appId: string) => `/apps/${appId}/data-model`,
  FORMS: (appId: string) => `/apps/${appId}/forms`,
  WORKFLOWS: (appId: string) => `/apps/${appId}/workflows`,
  SETTINGS: (appId: string) => `/apps/${appId}/settings`,
  ADMIN: '/admin',
} as const;
