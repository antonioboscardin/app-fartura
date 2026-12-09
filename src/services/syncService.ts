import { supabase } from '@/lib/supabase';
import type { ItemDespensa } from '@/store/despensaStore';
import type { ItemCompra } from '@/store/comprasStore';

// ── DESPENSA ──────────────────────────────────────────────

export async function carregarDespensaNuvem(userId: string): Promise<ItemDespensa[]> {
  const { data, error } = await supabase
    .from('despensa_itens')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    nome: r.nome,
    categoria: r.categoria,
    categoriaEmoji: r.categoria_emoji,
    quantidade: r.quantidade,
    unidade: r.unidade,
  }));
}

export async function adicionarDespensaNuvem(userId: string, item: ItemDespensa): Promise<void> {
  const { error } = await supabase.from('despensa_itens').insert({
    id: item.id,
    user_id: userId,
    nome: item.nome,
    categoria: item.categoria,
    categoria_emoji: item.categoriaEmoji,
    quantidade: item.quantidade,
    unidade: item.unidade,
  });
  if (error) throw error;
}

export async function removerDespensaNuvem(itemId: string): Promise<void> {
  const { error } = await supabase.from('despensa_itens').delete().eq('id', itemId);
  if (error) throw error;
}

export async function uploadDespensaNuvem(userId: string, itens: ItemDespensa[]): Promise<void> {
  if (itens.length === 0) return;
  await supabase.from('despensa_itens').delete().eq('user_id', userId);
  if (itens.length === 0) return;
  const { error } = await supabase.from('despensa_itens').insert(
    itens.map((item) => ({
      id: item.id,
      user_id: userId,
      nome: item.nome,
      categoria: item.categoria,
      categoria_emoji: item.categoriaEmoji,
      quantidade: item.quantidade,
      unidade: item.unidade,
    }))
  );
  if (error) throw error;
}


// ── COMPRAS ───────────────────────────────────────────────

export async function carregarComprasNuvem(userId: string): Promise<ItemCompra[]> {
  const { data, error } = await supabase
    .from('compras_itens')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    nome: r.nome,
    categoria: r.categoria,
    categoriaEmoji: r.categoria_emoji,
    quantidade: r.quantidade,
    unidade: r.unidade,
    comprado: r.comprado,
  }));
}

export async function adicionarComprasNuvem(userId: string, item: ItemCompra): Promise<void> {
  const { error } = await supabase.from('compras_itens').insert({
    id: item.id,
    user_id: userId,
    nome: item.nome,
    categoria: item.categoria,
    categoria_emoji: item.categoriaEmoji,
    quantidade: item.quantidade,
    unidade: item.unidade,
    comprado: item.comprado,
  });
  if (error) throw error;
}

export async function atualizarCompraComprado(itemId: string, comprado: boolean): Promise<void> {
  const { error } = await supabase
    .from('compras_itens')
    .update({ comprado })
    .eq('id', itemId);
  if (error) throw error;
}

export async function removerComprasNuvem(itemId: string): Promise<void> {
  const { error } = await supabase.from('compras_itens').delete().eq('id', itemId);
  if (error) throw error;
}

export async function uploadComprasNuvem(userId: string, itens: ItemCompra[]): Promise<void> {
  await supabase.from('compras_itens').delete().eq('user_id', userId);
  if (itens.length === 0) return;
  const { error } = await supabase.from('compras_itens').insert(
    itens.map((item) => ({
      id: item.id,
      user_id: userId,
      nome: item.nome,
      categoria: item.categoria,
      categoria_emoji: item.categoriaEmoji,
      quantidade: item.quantidade,
      unidade: item.unidade,
      comprado: item.comprado,
    }))
  );
  if (error) throw error;
}
