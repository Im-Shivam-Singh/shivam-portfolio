import { create } from "zustand";

type UIState = {
  /** Title of the project whose case-study modal is open, or null. */
  openProject: string | null;
  /** Command palette open state. */
  paletteOpen: boolean;
  setOpenProject: (title: string | null) => void;
  setPaletteOpen: (open: boolean) => void;
};

export const useUI = create<UIState>((set) => ({
  openProject: null,
  paletteOpen: false,
  setOpenProject: (title) => set({ openProject: title }),
  setPaletteOpen: (open) => set({ paletteOpen: open }),
}));
