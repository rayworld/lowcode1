import { create } from 'zustand';
import type { Application } from '@lowcode/shared-types';

interface AppState {
  currentApp: Application | null;
  apps: Application[];
  setCurrentApp: (app: Application | null) => void;
  setApps: (apps: Application[]) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  currentApp: null,
  apps: [],
  setCurrentApp: (app) => set({ currentApp: app }),
  setApps: (apps) => set({ apps }),
}));
