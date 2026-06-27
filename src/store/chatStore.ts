import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ChatMessage, ChatState } from '../types';

const HISTORY_KEY = '@taibu:chat_history';

interface ChatStore extends ChatState {
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'> & { id?: string; timestamp?: number }) => string;
  updateMessage: (id: string, partial: Partial<ChatMessage>) => void;
  clearMessages: () => void;
  setProcessing: (v: boolean) => void;
  loadHistory: () => Promise<void>;
}

let counter = 0;
const genId = () => `msg_${Date.now()}_${++counter}`;

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isProcessing: false,
  sessionStartTime: Date.now(),

  addMessage: (msg) => {
    const id = msg.id ?? genId();
    const full: ChatMessage = {
      ...msg as any,
      id,
      timestamp: msg.timestamp ?? Date.now(),
    };
    set((s) => ({ messages: [...s.messages, full] }));
    return id;
  },

  updateMessage: (id, partial) => {
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, ...partial } : m)),
    }));
  },

  clearMessages: () => {
    set({ messages: [], sessionStartTime: Date.now() });
    AsyncStorage.removeItem(HISTORY_KEY);
  },

  setProcessing: (v) => set({ isProcessing: v }),

  loadHistory: async () => {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      if (raw) {
        const msgs: ChatMessage[] = JSON.parse(raw);
        set({ messages: msgs, sessionStartTime: Date.now() });
      }
    } catch { /* ignore */ }
  },
}));

// Auto-save history debounce
let saveTimer: ReturnType<typeof setTimeout> | null = null;
export function triggerSaveHistory() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const msgs = useChatStore.getState().messages;
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(msgs));
  }, 1000);
}
