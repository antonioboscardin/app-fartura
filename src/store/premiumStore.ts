import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@fartura:premium';

export const LIMITE_FREE = {
  despensa: 30,
  receitasSugeridas: 5,
};

interface PremiumStore {
  isPremium: boolean;
  carregado: boolean;
  carregar: () => Promise<void>;
  ativarPremium: () => Promise<void>;
  cancelarPremium: () => Promise<void>;
}

export const usePremiumStore = create<PremiumStore>((set) => ({
  isPremium: false,
  carregado: false,

  carregar: async () => {
    try {
      const valor = await AsyncStorage.getItem(STORAGE_KEY);
      set({ isPremium: valor === 'true', carregado: true });
    } catch {
      set({ carregado: true });
    }
  },

  ativarPremium: async () => {
    await AsyncStorage.setItem(STORAGE_KEY, 'true');
    set({ isPremium: true });
  },

  cancelarPremium: async () => {
    await AsyncStorage.setItem(STORAGE_KEY, 'false');
    set({ isPremium: false });
  },
}));