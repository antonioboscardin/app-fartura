import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import { useDespensaStore } from '@/store/despensaStore';
import { useComprasStore } from '@/store/comprasStore';
interface AuthStore {
  session: Session | null;
  user: User | null;
  carregando: boolean;
  inicializar: () => Promise<void>;
  entrarComEmail: (email: string, senha: string) => Promise<string | null>;
  criarConta: (email: string, senha: string) => Promise<string | null>;
  sair: () => Promise<void>;
}
export const useAuthStore = create<AuthStore>((set) => ({
  session: null,
  user: null,
  carregando: true,
  inicializar: async () => {
    try {
      const { data } = await supabase.auth.getSession();
      set({ session: data.session, user: data.session?.user ?? null, carregando: false });
    } catch {
      set({ carregando: false });
    }
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
    });
  },
  entrarComEmail: async (email, senha) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
      if (error) return 'E-mail ou senha incorretos.';
      const userId = data.user?.id;
      if (userId) {
        try {
          await useDespensaStore.getState().uploadParaNuvem(userId);
          await useComprasStore.getState().uploadParaNuvem(userId);
          useDespensaStore.setState({ carregado: false });
          useComprasStore.setState({ carregado: false });
          await useDespensaStore.getState().carregar(userId);
          await useComprasStore.getState().carregar(userId);
        } catch {
          // Sync falhou (sem internet/RLS) — mantém dados locais; o login já ocorreu.
        }
      }
      return null;
    } catch {
      return 'Erro de conexão. Verifique sua internet.';
    }
  },
  criarConta: async (email, senha) => {
    try {
      const { data, error } = await supabase.auth.signUp({ email, password: senha });
      if (error) return error.message;
      const userId = data.session?.user?.id;
      if (userId) {
        try {
          await useDespensaStore.getState().uploadParaNuvem(userId);
          await useComprasStore.getState().uploadParaNuvem(userId);
          useDespensaStore.setState({ carregado: false });
          useComprasStore.setState({ carregado: false });
          await useDespensaStore.getState().carregar(userId);
          await useComprasStore.getState().carregar(userId);
        } catch {
          // Sync falhou — mantém dados locais; a conta já foi criada.
        }
      }
      return null;
    } catch {
      return 'Erro de conexão. Verifique sua internet.';
    }
  },
  sair: async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) set({ session: null, user: null });
  },
}));
