import { create } from 'zustand';

interface SettingsState {
  baseUrl: string;
  apiKey: string;
  model: string;
  set: (patch: Partial<Pick<SettingsState, 'baseUrl' | 'apiKey' | 'model'>>) => void;
}

/** 默认仅会话内存持有 key(spec §1.4 安全:持久化为后续 opt-in)。 */
export const useSettings = create<SettingsState>((set) => ({
  baseUrl: 'https://openrouter.ai/api/v1', // 预设示例,用户可改
  apiKey: '',
  model: '',
  set: (patch) => set(patch),
}));
