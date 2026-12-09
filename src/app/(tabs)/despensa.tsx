import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { CATEGORIAS } from '@/constants/categorias';
import { UNIDADES } from '@/constants/Unidades';
import { ItemDespensa } from '@/store/despensaStore';
import { useDespensaStore } from '@/store/despensaStore';
import { useAuthStore } from '@/store/authStore';
import { usePremiumStore, LIMITE_FREE } from '@/store/premiumStore';
import { router } from 'expo-router';
export default function DespensaScreen() {
  const { itens, carregado, carregar, adicionarItem, removerItem } = useDespensaStore();
  const user = useAuthStore((s) => s.user);
  const isPremium = usePremiumStore(s => s.isPremium);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [modalAcabandoVisivel, setModalAcabandoVisivel] = useState(false);
  const [nomeItem, setNomeItem] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(CATEGORIAS[0]);
  const [quantidade, setQuantidade] = useState(1);
  const [unidade, setUnidade] = useState(UNIDADES[0]);
  const [itemSelecionadoParaAcabar, setItemSelecionadoParaAcabar] = useState<ItemDespensa | null>(null);
  const [quantidadeComprar, setQuantidadeComprar] = useState(1);
  useEffect(() => { if (!carregado) carregar(user?.id); }, [carregado, carregar, user?.id]);
  const resetModal = () => {
    setNomeItem('');
    setCategoriaSelecionada(CATEGORIAS[0]);
    setQuantidade(1);
    setUnidade(UNIDADES[0]);
    setModalVisivel(false);
  };
  const handleAdicionar = async () => {
    if (!nomeItem.trim()) return;
    if (!isPremium && itens.length >= LIMITE_FREE.despensa) {
      setModalVisivel(false);
      Alert.alert(
        'Limite atingido',
        `O plano gratuito permite até ${LIMITE_FREE.despensa} itens na despensa. Assine o Premium para adicionar sem limites.`,
        [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Ver Premium', onPress: () => router.push('/premium') },
        ]
      );
      return;
    }
    await adicionarItem(nomeItem, categoriaSelecionada.nome, categoriaSelecionada.emoji, quantidade, unidade.value, user?.id);
    resetModal();
  };
  const handleRemover = (id: string, nome: string) => {
    Alert.alert('Remover item', `Remover "${nome}" da despensa?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => removerItem(id, user?.id) },
    ]);
  };

  const handleAcabando = (item: ItemDespensa) => {
    setItemSelecionadoParaAcabar(item);
    setQuantidadeComprar(1);
    setModalAcabandoVisivel(true);
  };

  const handleAdicionarACo = async () => {
    if (!itemSelecionadoParaAcabar) return;
    await adicionarItem(itemSelecionadoParaAcabar.nome, itemSelecionadoParaAcabar.categoria, itemSelecionadoParaAcabar.categoriaEmoji, quantidadeComprar, unidade.value, user?.id);
    setModalAcabandoVisivel(false);
    setItemSelecionadoParaAcabar(null);
    setQuantidadeComprar(1);
  };
  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Minha Despensa</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setModalVisivel(true)}>
          <Ionicons name="add" size={22} color={Colors.branco} />
        </TouchableOpacity>
      </View>
      {itens.length === 0 ? (
        <View style={s.empty}>
          <Ionicons name="archive-outline" size={52} color={Colors.borda} />
          <Text style={s.emptyTitle}>Despensa vazia</Text>
          <Text style={s.emptyText}>Toque no + para adicionar o que você tem em casa</Text>
        </View>
      ) : (
        <FlatList
          data={itens}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <View style={s.itemCard}>
              <Text style={s.itemEmoji}>{item.categoriaEmoji}</Text>
              <View style={s.itemInfo}>
                <Text style={s.itemNome}>{item.nome}</Text>
                <Text style={s.itemCat}>
                  {item.quantidade === 1 && item.unidade === 'un' ? item.categoria : `${item.quantidade} ${item.unidade} • ${item.categoria}`}
                </Text>
              </View>
              <TouchableOpacity onPress={() => handleRemover(item.id, item.nome)} style={s.deleteBtn}>
                <Ionicons name="trash-outline" size={18} color={Colors.textoSecundario} />
              </TouchableOpacity>
              <TouchableOpacity style={s.btnAcabando} onPress={() => handleAcabando(item)}>
                <Text style={s.btnAcabandoTexto}>Está acabando</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
      <Modal visible={modalVisivel} transparent animationType="slide" onRequestClose={resetModal}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Adicionar item</Text>
            <TextInput
              style={s.input}
              placeholder="Nome do produto (ex: Arroz, Sabão...)"
              placeholderTextColor={Colors.textoSecundario}
              value={nomeItem}
              onChangeText={setNomeItem}
              autoFocus
              maxLength={50}
              autoCapitalize="sentences"
              returnKeyType="done"
              onSubmitEditing={handleAdicionar}
            />
            <Text style={s.catLabel}>Quantidade</Text>
            <View style={s.qtdRow}>
              <TouchableOpacity
                style={s.qtdBtn}
                onPress={() => setQuantidade((q) => Math.max(1, q - 1))}
                disabled={quantidade <= 1}>
                <Ionicons name="remove" size={18} color={quantidade <= 1 ? Colors.borda : Colors.verdeDark} />
              </TouchableOpacity>
              <Text style={s.qtdNum}>{quantidade}</Text>
              <TouchableOpacity
                style={s.qtdBtn}
                onPress={() => setQuantidade((q) => Math.min(99, q + 1))}
                disabled={quantidade >= 99}>
                <Ionicons name="add" size={18} color={quantidade >= 99 ? Colors.borda : Colors.verdeDark} />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {UNIDADES.map((u) => (
                <TouchableOpacity
                  key={u.value}
                  style={[s.catChip, unidade.value === u.value && s.catChipActive]}
                  onPress={() => setUnidade(u)}>
                  <Text style={[s.catNome, unidade.value === u.value && s.catNomeActive]}>{u.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={s.catLabel}>Categoria</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {CATEGORIAS.map((cat) => (
                <TouchableOpacity
                  key={cat.nome}
                  style={[s.catChip, categoriaSelecionada.nome === cat.nome && s.catChipActive]}
                  onPress={() => setCategoriaSelecionada(cat)}>
                  <Text style={s.catEmoji}>{cat.emoji}</Text>
                  <Text style={[s.catNome, categoriaSelecionada.nome === cat.nome && s.catNomeActive]}>{cat.nome}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[s.confirmBtn, !nomeItem.trim() && { opacity: 0.4 }]}
              onPress={handleAdicionar}
              disabled={!nomeItem.trim()}>
              <Text style={s.confirmText}>Adicionar à despensa</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelBtn} onPress={resetModal}>
              <Text style={s.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      <Modal visible={modalAcabandoVisivel} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Adicionar à lista de compras</Text>
            <Text style={s.catLabel}>Quantidade</Text>
            <View style={s.qtdRow}>
              <TouchableOpacity style={s.qtdBtn} onPress={() => setQuantidadeComprar((q) => Math.max(1, q - 1))} disabled={quantidadeComprar <= 1}>
                <Ionicons name="remove" size={18} color={quantidadeComprar <= 1 ? Colors.borda : Colors.verdeDark} />
              </TouchableOpacity>
              <Text style={s.qtdNum}>{quantidadeComprar}</Text>
              <TouchableOpacity style={s.qtdBtn} onPress={() => setQuantidadeComprar((q) => Math.min(99, q + 1))} disabled={quantidadeComprar >= 99}>
                <Ionicons name="add" size={18} color={quantidadeComprar >= 99 ? Colors.borda : Colors.verdeDark} />
              </TouchableOpacity>
            </View>
            <Text style={s.catLabel}>Unidade</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {UNIDADES.map((u) => (
                <TouchableOpacity key={u.value} style={[s.catChip, unidade.value === u.value && s.catChipActive]} onPress={() => setUnidade(u)}>
                  <Text style={[s.catNome, unidade.value === u.value && s.catNomeActive]}>{u.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={[s.confirmBtn, !quantidadeComprar && { opacity: 0.4 }]} onPress={handleAdicionarACo} disabled={!quantidadeComprar}>
              <Text style={s.confirmText}>Adicionar à lista de compras</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelBtn} onPress={() => setModalAcabandoVisivel(false)}>
              <Text style={s.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.creme },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: '500', color: Colors.texto },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.verde, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '500', color: Colors.textoSecundario },
  emptyText: { fontSize: 13, color: Colors.textoSecundario, textAlign: 'center', lineHeight: 20 },
  itemCard: { backgroundColor: Colors.branco, borderRadius: 12, borderWidth: 0.5, borderColor: Colors.borda, flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12 },
  itemEmoji: { fontSize: 26, width: 36, textAlign: 'center' },
  itemInfo: { flex: 1 },
  itemNome: { fontSize: 14, fontWeight: '500', color: Colors.texto },
  itemCat: { fontSize: 11, color: Colors.textoSecundario, marginTop: 2 },
  deleteBtn: { padding: 4 },
  btnAcabando: { marginLeft: 8, padding: 8, borderRadius: 6, backgroundColor: Colors.verdeLight, justifyContent: 'center', alignItems: 'center' },
  btnAcabandoTexto: { fontSize: 10, color: Colors.verdeDark, fontWeight: '500' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { backgroundColor: Colors.branco, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 36 },
  modalHandle: { width: 36, height: 4, backgroundColor: Colors.borda, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '500', color: Colors.texto, marginBottom: 16 },
  input: { backgroundColor: Colors.creme, borderRadius: 10, borderWidth: 0.5, borderColor: Colors.borda, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: Colors.texto, marginBottom: 16 },
  catLabel: { fontSize: 13, fontWeight: '500', color: Colors.texto, marginBottom: 10 },
  qtdRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  qtdBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.verdeLight, justifyContent: 'center', alignItems: 'center' },
  qtdNum: { fontSize: 18, fontWeight: '500', color: Colors.texto, minWidth: 40, textAlign: 'center' },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 0.5, borderColor: Colors.borda, backgroundColor: Colors.branco, marginRight: 8 },
  catChipActive: { backgroundColor: Colors.verdeLight, borderColor: Colors.verde },
  catEmoji: { fontSize: 14 },
  catNome: { fontSize: 12, color: Colors.textoSecundario },
  catNomeActive: { color: Colors.verdeDark, fontWeight: '500' },
  confirmBtn: { backgroundColor: Colors.verde, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  confirmText: { fontSize: 15, fontWeight: '500', color: Colors.branco },
  cancelBtn: { alignItems: 'center', paddingVertical: 10 },
  cancelText: { fontSize: 14, color: Colors.textoSecundario },
});