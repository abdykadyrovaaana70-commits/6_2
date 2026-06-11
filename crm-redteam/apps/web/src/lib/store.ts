import { create } from 'zustand';

type Locale = 'ru' | 'en' | 'uz';
type UiState = {
  locale: Locale;
  commandOpen: boolean;
  setLocale: (locale: Locale) => void;
  setCommandOpen: (open: boolean) => void;
};

export const useUiStore = create<UiState>((set) => ({
  locale: 'ru',
  commandOpen: false,
  setLocale: (locale) => set({ locale }),
  setCommandOpen: (commandOpen) => set({ commandOpen }),
}));
