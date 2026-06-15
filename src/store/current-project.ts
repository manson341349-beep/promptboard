import { create } from 'zustand';
import type { Project, Character, Reference, CharacterOutput } from '../lib/storage/manifest';
import { newCharacter, addOutputToCharacter, addRefToCharacter } from '../lib/storage/manifest';
import { loadProject, saveProject } from '../lib/storage/project-files';

interface CurrentProjectState {
  project: Project | null;
  load: (id: string) => Promise<void>;
  clear: () => void;
  addCharacter: (name: string) => Promise<void>;
  updateCharacter: (id: string, patch: Partial<Pick<Character, 'name' | 'identityAnchors'>>) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  addReference: (charId: string, ref: Reference) => Promise<void>;
  addOutput: (charId: string, out: CharacterOutput) => Promise<void>;
}

export const useCurrentProject = create<CurrentProjectState>((set, get) => {
  // 统一存盘:bump updatedAt → saveProject → 更新内存
  async function persist(next: Project): Promise<void> {
    const updated = { ...next, updatedAt: new Date().toISOString() };
    await saveProject(updated);
    set({ project: updated });
  }
  return {
    project: null,
    load: async (id) => set({ project: await loadProject(id) }),
    clear: () => set({ project: null }),
    addCharacter: async (name) => {
      const p = get().project; if (!p) return;
      await persist({ ...p, characters: [...p.characters, newCharacter(name)] });
    },
    updateCharacter: async (id, patch) => {
      const p = get().project; if (!p) return;
      await persist({ ...p, characters: p.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
    },
    deleteCharacter: async (id) => {
      const p = get().project; if (!p) return;
      await persist({ ...p, characters: p.characters.filter((c) => c.id !== id) });
    },
    addReference: async (charId, ref) => {
      const p = get().project; if (!p) return;
      await persist({
        ...p,
        references: [...p.references, ref],
        characters: p.characters.map((c) => (c.id === charId ? addRefToCharacter(c, ref.id) : c)),
      });
    },
    addOutput: async (charId, out) => {
      const p = get().project; if (!p) return;
      await persist({
        ...p,
        characters: p.characters.map((c) => (c.id === charId ? addOutputToCharacter(c, out) : c)),
      });
    },
  };
});
