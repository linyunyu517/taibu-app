import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DeepSeekConfig, Settings } from '../types';

const DEFAULT_DEEPSEEK: DeepSeekConfig = {
  apiKey: '',
  baseUrl: 'https://api.deepseek.com',
  model: 'deepseek-v4-flash',
  thinkingMode: true,
  reasoningEffort: 'max',
  temperature: 0.7,
  maxTokens: 8192,
};

const STORAGE_KEY = '@taibu:settings';

interface SettingsStore extends Settings {
  loaded: boolean;
  isUnlocked: boolean;
  load: () => Promise<void>;
  save: () => Promise<void>;
  updateDeepSeek: (partial: Partial<DeepSeekConfig>) => void;
  resetDeepSeek: () => void;
  unlock: () => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  deepseek: { ...DEFAULT_DEEPSEEK },
  fontSize: 'medium',
  historyEnabled: true,
  loaded: false,
  isUnlocked: false,

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const stored: Partial<Settings> = JSON.parse(raw);
        set({
          deepseek: { ...DEFAULT_DEEPSEEK, ...stored.deepseek },
          fontSize: stored.fontSize ?? 'medium',
          historyEnabled: stored.historyEnabled ?? true,
          loaded: true,
        });
      } else {
        set({ loaded: true });
      }
      // 读取激活状态
      const unlockedRaw = await AsyncStorage.getItem('@taibu:unlocked');
      if (unlockedRaw === 'true') {
        set({ isUnlocked: true });
      }
    } catch {
      set({ loaded: true });
    }
  },

  unlock: async () => {
    await AsyncStorage.setItem('@taibu:unlocked', 'true');
    set({ isUnlocked: true });
  },

  save: async () => {
    const { deepseek, fontSize, historyEnabled } = get();
    const payload: Settings = { deepseek, fontSize, historyEnabled };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  },

  updateDeepSeek: (partial: Partial<DeepSeekConfig>) => {
    set((s) => ({ deepseek: { ...s.deepseek, ...partial } }));
    get().save();
  },

  resetDeepSeek: () => {
    set({ deepseek: { ...DEFAULT_DEEPSEEK } });
    get().save();
  },
}));
