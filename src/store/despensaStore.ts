import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  carregarDespensaNuvem,
  adicionarDespensaNuvem,
  removerDespensaNuvem,
  uploadDespensaNuvem,
} from '@/services/syncService';
const STORAGE_KEY = '@fartura:despensa';
export interface ItemDespensa {
  id: string;
  nome: string;
  categoria: string;
  categoriaEmoji: string;
  quantidade: number;
  unidade: string;
}
interface DespensaStore {
  itens: ItemDespensa[];
  carregado: boolean;
  carregar: (userId?: string) => Promise<void>;
  adicionarItem: (nome: string, categoria: string, categoriaEmoji: string, quantidade: number, unidade: string, userId?: string) => Promise<void>;
  removerItem: (id: string, userId?: string) => Promise<void>;
  uploadParaNuvem: (userId: string) => Promise<void>;
}
export const useDespensaStore = create<DespensaStore>((set, get) => ({
  itens: [],
  carregado: false,
  carregar: async (userId?) => {
    try {
      if (userId) {
        const itens = await carregarDespensaNuvem(userId);
        set({ itens, carregado: true });
      } else {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = json ? JSON.parse(json) : [];
        const itens: ItemDespensa[] = Array.isArray(parsed)
          ? parsed.map((i) => ({
              ...i,
              quantidade: typeof i.quantidade === 'number' ? i.quantidade : 1,
              unidade: typeof i.unidade === 'string' ? i.unidade : 'un',
            }))
          : [];
        set({ itens, carregado: true });
      }
    } catch {
      set({ itens: [], carregado: true });
    }
  },
  adicionarItem: async (nome, categoria, categoriaEmoji, quantidade, unidade, userId?) => {
    // Evita duplicar itens na despensa
    const existente = get().itens.find(i => i.nome.toLowerCase().trim() === nome.trim().toLowerCase());
    if (existente) return;
    const novoItem: ItemDespensa = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nome: nome.trim(),
      categoria,
      categoriaEmoji,
      quantidade,
      unidade,
    };
    const itens = [...get().itens, novoItem];
    set({ itens });
    if (userId) {
      await adicionarDespensaNuvem(userId, novoItem).catch(() => {});
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    }
  },
  removerItem: async (id, userId?) => {
    const itens = get().itens.filter((i) => i.id !== id);
    set({ itens });
    if (userId) {
      await removerDespensaNuvem(id).catch(() => {});
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    }
  },
  uploadParaNuvem: async (userId: string) => {
    const itens = get().itens;
    await uploadDespensaNuvem(userId, itens);
  },
}));
