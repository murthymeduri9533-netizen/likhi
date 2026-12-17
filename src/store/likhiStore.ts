'use client';

import { create } from 'zustand';
import type { ChannelId, LikhiSession } from '@/types/likhi';

interface LikhiClientState {
  session: LikhiSession | null;
  activeChannel: ChannelId;
  sidebarCollapsed: boolean;
  ttsAutoSpeak: boolean;
  activeSpeakerId: string | null;
  setSession: (session: LikhiSession | null) => void;
  setActiveChannel: (channel: ChannelId) => void;
  toggleSidebar: () => void;
  setTtsAutoSpeak: (val: boolean) => void;
  setActiveSpeakerId: (id: string | null) => void;
}

export const useLikhiStore = create<LikhiClientState>((set) => ({
  session: null,
  activeChannel: 'kt-hub',
  sidebarCollapsed: false,
  ttsAutoSpeak: false,
  activeSpeakerId: null,
  setSession: (session) => set({ session }),
  setActiveChannel: (activeChannel) => set({ activeChannel }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setTtsAutoSpeak: (ttsAutoSpeak) => set({ ttsAutoSpeak }),
  setActiveSpeakerId: (activeSpeakerId) => set({ activeSpeakerId })
}));
