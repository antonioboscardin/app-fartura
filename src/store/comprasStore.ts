import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDespensaStore } from './despensaStore';
import {
  carregarComprasNuvem,
  adicionarComprasNuvem,
  atualizarCompraComprado,
  removerComprasNuvem,
  uploadComprasNuvem,
} from '@/services/syncService';
const STORAGE_KEY = '@fartura:compras';
export interface ItemCompra {
  id: string;
  nome: string;
  categoria: string;
  categoriaEmoji: string;
  quantidade: number;
  unidade: string;
  comprado: boolean;
}
interface ComprasStore {
  itens: ItemCompra[];
  carregado: boolean;
  carregar: (userId?: string) => Promise<void>;
  adicionarItem: (nome: string, categoria: string, categoriaEmoji: string, quantidade: number, unidade: string, userId?: string) => Promise<void>;
  marcarComprado: (id: string, userId?: string) => Promise<void>;
  removerItem: (id: string, userId?: string) => Promise<void>;
  limparComprados: (userId?: string) => Promise<void>;
  uploadParaNuvem: (userId: string) => Promise<void>;
}
export const useComprasStore = create<ComprasStore>((set, get) => ({
  itens: [],
  carregado: false,
  carregar: async (userId?) => {
    try {
      if (userId) {
        const itens = await carregarComprasNuvem(userId);
        set({ itens, carregado: true });
      } else {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = json ? JSON.parse(json) : [];
        const itens: ItemCompra[] = Array.isArray(parsed)
          ? parsed.map((i) => ({
              ...i,
              quantidade: typeof i.quantidade === 'number' ? i.quantidade : 1,
              unidade: typeof i.unidade === 'string' ? i.unidade : 'un',
              comprado: !!i.comprado,
            }))
          : [];
        set({ itens, carregado: true });
      }
    } catch {
      set({ itens: [], carregado: true });
    }
  },
  adicionarItem: async (nome, categoria, categoriaEmoji, quantidade, unidade, userId?) => {
    const novoItem: ItemCompra = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nome: nome.trim(),
      categoria,
      categoriaEmoji,
      quantidade,
      unidade,
      comprado: false,
    };
    const itens = [...get().itens, novoItem];
    set({ itens });
    if (userId) {
      await adicionarComprasNuvem(userId, novoItem).catch(() => {});
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    }
  },
  marcarComprado: async (id, userId?) => {
    const item = get().itens.find((i) => i.id === id);
    if (!item) return;
    const novoComprado = !item.comprado;
    const itens = get().itens.map((i) =>
      i.id === id ? { ...i, comprado: novoComprado } : i
    );
    set({ itens });
    if (userId) {
      await atualizarCompraComprado(id, novoComprado).catch(() => {});
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    }
    if (novoComprado) {
      await useDespensaStore.getState().adicionarItem(
        item.nome, item.categoria, item.categoriaEmoji,
        item.quantidade, item.unidade, userId
      );
    } else {
      const despensaItens = useDespensaStore.getState().itens;
      const ultimo = [...despensaItens].reverse().find(
        (d) =>
          d.nome.toLowerCase() === item.nome.toLowerCase() &&
          d.quantidade === item.quantidade &&
          d.unidade === item.unidade
      );
      if (ultimo) {
        await useDespensaStore.getState().removerItem(ultimo.id, userId);
      }
    }
  },
  removerItem: async (id, userId?) => {
    const itens = get().itens.filter((i) => i.id !== id);
    set({ itens });
    if (userId) {
      await removerComprasNuvem(id).catch(() => {});
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    }
  },
  limparComprados: async (userId?) => {
    const removidos = get().itens.filter((i) => i.comprado);
    const itens = get().itens.filter((i) => !i.comprado);
    set({ itens });
    if (userId) {
      await Promise.all(removidos.map((i) => removerComprasNuvem(i.id).catch(() => {})));
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    }
  },
  uploadParaNuvem: async (userId: string) => {
    const itens = get().itens;
    await uploadComprasNuvem(userId, itens);
  },
}));
