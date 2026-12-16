import { create } from "zustand";
import type { Source } from "@/api/types";

/** Transient UI state. Not persisted. */
interface UiState {
  /** Answer currently being revealed with the typing animation. */
  streamingMessageId: string | null;
  /** Source shown in the drawer. */
  activeSource: Source | null;
  demoPanelOpen: boolean;
  /** Text read out by the polite live region. */
  announcement: string;
  setStreaming: (id: string | null) => void;
  openSource: (source: Source | null) => void;
  setDemoPanelOpen: (open: boolean) => void;
  announce: (text: string) => void;
}

export const useUi = create<UiState>()((set) => ({
  streamingMessageId: null,
  activeSource: null,
  demoPanelOpen: false,
  announcement: "",
  setStreaming: (streamingMessageId) => set({ streamingMessageId }),
  openSource: (activeSource) => set({ activeSource }),
  setDemoPanelOpen: (demoPanelOpen) => set({ demoPanelOpen }),
  announce: (announcement) => set({ announcement }),
}));
