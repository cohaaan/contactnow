import { create } from 'zustand';
import { User, Workspace, Channel, Message, DirectMessageGroup } from '../../shared/types';

interface AppState {
  // Auth
  user: User | null;
  setUser: (user: User | null) => void;

  // Workspaces
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  setWorkspaces: (workspaces: Workspace[]) => void;
  setCurrentWorkspace: (workspace: Workspace | null) => void;

  // Channels
  channels: Channel[];
  currentChannel: Channel | null;
  setChannels: (channels: Channel[]) => void;
  setCurrentChannel: (channel: Channel | null) => void;
  addChannel: (channel: Channel) => void;
  updateChannel: (channelId: string, updates: Partial<Channel>) => void;

  // Messages
  messages: Record<string, Message[]>;
  setMessages: (channelId: string, messages: Message[]) => void;
  addMessage: (channelId: string, message: Message) => void;
  updateMessage: (channelId: string, messageId: string, updates: Partial<Message>) => void;
  deleteMessage: (channelId: string, messageId: string) => void;

  // DMs
  dmGroups: DirectMessageGroup[];
  currentDMGroup: DirectMessageGroup | null;
  setDMGroups: (groups: DirectMessageGroup[]) => void;
  setCurrentDMGroup: (group: DirectMessageGroup | null) => void;

  // UI
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  showThreadPanel: boolean;
  threadMessage: Message | null;
  setThreadPanel: (show: boolean, message?: Message | null) => void;
}

export const useStore = create<AppState>((set) => ({
  // Auth
  user: null,
  setUser: (user) => set({ user }),

  // Workspaces
  workspaces: [],
  currentWorkspace: null,
  setWorkspaces: (workspaces) => set({ workspaces }),
  setCurrentWorkspace: (currentWorkspace) => set({ currentWorkspace }),

  // Channels
  channels: [],
  currentChannel: null,
  setChannels: (channels) => set({ channels }),
  setCurrentChannel: (currentChannel) => set({ currentChannel }),
  addChannel: (channel) =>
    set((state) => ({ channels: [...state.channels, channel] })),
  updateChannel: (channelId, updates) =>
    set((state) => ({
      channels: state.channels.map((c) =>
        c.id === channelId ? { ...c, ...updates } : c
      ),
    })),

  // Messages
  messages: {},
  setMessages: (channelId, messages) =>
    set((state) => ({
      messages: { ...state.messages, [channelId]: messages },
    })),
  addMessage: (channelId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: [...(state.messages[channelId] || []), message],
      },
    })),
  updateMessage: (channelId, messageId, updates) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).map((m) =>
          m.id === messageId ? { ...m, ...updates } : m
        ),
      },
    })),
  deleteMessage: (channelId, messageId) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [channelId]: (state.messages[channelId] || []).filter(
          (m) => m.id !== messageId
        ),
      },
    })),

  // DMs
  dmGroups: [],
  currentDMGroup: null,
  setDMGroups: (dmGroups) => set({ dmGroups }),
  setCurrentDMGroup: (currentDMGroup) => set({ currentDMGroup }),

  // UI
  theme: 'light',
  setTheme: (theme) => set({ theme }),
  sidebarCollapsed: false,
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  showThreadPanel: false,
  threadMessage: null,
  setThreadPanel: (showThreadPanel, threadMessage = null) =>
    set({ showThreadPanel, threadMessage }),
}));
