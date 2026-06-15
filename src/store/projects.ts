import { create } from 'zustand';
import type { ProjectMeta, ProjectType } from '../lib/storage/manifest';
import * as files from '../lib/storage/project-files';

interface ProjectsState {
  list: ProjectMeta[];
  currentId: string | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  create: (name: string, type: ProjectType) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  open: (id: string) => void;
  back: () => void;
}

export const useProjects = create<ProjectsState>((set, get) => ({
  list: [],
  currentId: null,
  loading: false,
  error: '',
  refresh: async () => {
    set({ loading: true, error: '' });
    try {
      set({ list: await files.listProjects() });
    } catch (e) {
      set({ error: String(e) });
    } finally {
      set({ loading: false });
    }
  },
  create: async (name, type) => {
    const p = await files.createAndSave(name, type);
    await get().refresh();
    set({ currentId: p.id });
  },
  rename: async (id, name) => {
    await files.renameProject(id, name);
    await get().refresh();
  },
  remove: async (id) => {
    await files.deleteProject(id);
    if (get().currentId === id) set({ currentId: null });
    await get().refresh();
  },
  open: (id) => set({ currentId: id }),
  back: () => set({ currentId: null }),
}));
