import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@fartura:favoritos';

interface FavoritosStore {
  ids: string[];
  carregado: boolean;
  carregar: () => Promise<void>;
  alternarFavorito: (id: string) => Promise<void>;
  isFavorito: (id: string) => boolean;
}

export const useFavoritosStore = create<FavoritosStore>((set, get) => ({
  ids: [],
  carregado: false,

  carregar: async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed = json ? JSON.parse(json) : [];
      set({ ids: Array.isArray(parsed) ? parsed : [], carregado: true });
    } catch {
      set({ ids: [], carregado: true });
    }
  },

  alternarFavorito: async (id) => {
    const ids = get().ids.includes(id)
      ? get().ids.filter(i => i !== id)
      : [...get().ids, id];
    set({ ids });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  },

  isFavorito: (id) => get().ids.includes(id),
}));