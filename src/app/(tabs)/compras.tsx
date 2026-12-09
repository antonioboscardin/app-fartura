import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { CATEGORIAS } from '@/constants/categorias';
import { UNIDADES } from '@/constants/Unidades';
import { useComprasStore } from '@/store/comprasStore';
import { useDespensaStore } from '@/store/despensaStore';
import { useAuthStore } from '@/store/authStore';
export default function ComprasScreen() {
  const { itens, carregado, carregar, adicionarItem, marcarComprado, removerItem, limparComprados } = useComprasStore();
  const despensaCarregado = useDespensaStore(s => s.carregado);
  const carregarDespensa = useDespensaStore(s => s.carregar);
  const user = useAuthStore((s) => s.user);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [nomeItem, setNomeItem] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(CATEGORIAS[0]);
  const [quantidade, setQuantidade] = useState(1);
  const [unidade, setUnidade] = useState(UNIDADES[0]);
  useEffect(() => {
    if (!carregado) carregar(user?.id);
    if (!despensaCarregado) carregarDespensa(user?.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pendentes = itens.filter((i) => !i.comprado);
  const comprados = itens.filter((i) => i.comprado);
  const resetModal = () => {
    setNomeItem('');
    setCategoriaSelecionada(CATEGORIAS[0]);
    setQuantidade(1);
    setUnidade(UNIDADES[0]);
    setModalVisivel(false);
  };
  const handleAdicionar = async () => {
    if (!nomeItem.trim()) return;
    await adicionarItem(nomeItem, categoriaSelecionada.nome, categoriaSelecionada.emoji, quantidade, unidade.value, user?.id);
    resetModal();
  };
  const handleRemover = (id: string, nome: string) => {
    Alert.alert('Remover item', `Remover "${nome}" da lista?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => removerItem(id, user?.id) },
    ]);
  };
  const handleLimparComprados = () => {
    if (comprados.length === 0) return;
    Alert.alert('Limpar comprados', `Remover ${comprados.length} item(s) já comprado(s) da lista?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: () => limparComprados(user?.id) },
    ]);
  };
  const handleCompartilhar = async () => {
    if (itens.length === 0) return;
    const linhas = itens.map((i) => `• ${i.quantidade} ${i.unidade} — ${i.nome}${i.comprado ? ' ✓' : ''}`);
    try {
      await Share.share({
        title: 'Lista de Compras — Fartura',
        message: `📝 Lista de Compras (Fartura)\n\n${linhas.join('\n')}`,
      });
    } catch {
      // usuário cancelou o compartilhamento
    }
  };

  const renderItem = ({ item }: { item: (typeof itens)[0] }) => (
    <TouchableOpacity
      style={[s.itemCard, item.comprado && s.itemCardComprado]}
      onPress={() => marcarComprado(item.id, user?.id)}
      onLongPress={() => handleRemover(item.id, item.nome)}
      activeOpacity={0.7}>
      <View style={[s.checkbox, item.comprado && s.checkboxChecked]}>
        {item.comprado && <Ionicons name="checkmark" size={14} color={Colors.branco} />}
      </View>
      <Text style={s.itemEmoji}>{item.categoriaEmoji}</Text>
      <View style={s.qtdBadge}>
        <Text style={s.qtdBadgeText}>{item.quantidade} {item.unidade}</Text>
      </View>
      <View style={s.itemInfo}>
        <Text style={[s.itemNome, item.comprado && s.itemNomeComprado]}>{item.nome}</Text>
        <Text style={s.itemCat}>{item.categoria}</Text>
      </View>
      {item.comprado && (
        <View style={s.despensaBadge}>
          <Text style={s.despensaBadgeText}>✓ Despensa</Text>
        </View>
      )}
    </TouchableOpacity>
  );
  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Lista de Compras</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {itens.length > 0 && (
            <TouchableOpacity style={s.clearBtn} onPress={handleCompartilhar}>
              <Ionicons name="share-social-outline" size={18} color={Colors.textoSecundario} />
            </TouchableOpacity>
          )}
          {comprados.length > 0 && (
            <TouchableOpacity style={s.clearBtn} onPress={handleLimparComprados}>
              <Ionicons name="trash-outline" size={18} color={Colors.textoSecundario} />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.addBtn} onPress={() => setModalVisivel(true)}>
            <Ionicons name="add" size={22} color={Colors.branco} />
          </TouchableOpacity>
        </View>
      </View>
      {itens.length === 0 ? (
        <View style={s.empty}>
          <Ionicons name="cart-outline" size={52} color={Colors.borda} />
          <Text style={s.emptyTitle}>Lista vazia</Text>
          <Text style={s.emptyText}>Toque no + para adicionar o que você precisa comprar</Text>
        </View>
      ) : (
        <FlatList
          data={[...pendentes, ...comprados]}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          ListHeaderComponent={
            pendentes.length > 0 && comprados.length > 0 ? (
              <View><Text style={s.sectionLabel}>{pendentes.length} pendente(s)</Text></View>
            ) : undefined
          }
          renderItem={renderItem}
          ListFooterComponent={
            comprados.length > 0 ? (
              <Text style={[s.sectionLabel, { marginTop: 16 }]}>✓ {comprados.length} comprado(s) — já na sua despensa</Text>
            ) : undefined
          }
        />
      )}
      <Modal visible={modalVisivel} transparent animationType="slide" onRequestClose={resetModal}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Adicionar à lista</Text>
            <TextInput
              style={s.input}
              placeholder="O que você precisa comprar?"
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
              <Text style={s.confirmText}>Adicionar à lista</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelBtn} onPress={resetModal}>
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
  clearBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.creme, borderWidth: 0.5, borderColor: Colors.borda, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '500', color: Colors.textoSecundario },
  emptyText: { fontSize: 13, color: Colors.textoSecundario, textAlign: 'center', lineHeight: 20 },
  sectionLabel: { fontSize: 12, color: Colors.textoSecundario, fontWeight: '500', marginBottom: 8 },
  itemCard: { backgroundColor: Colors.branco, borderRadius: 12, borderWidth: 0.5, borderColor: Colors.borda, flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  itemCardComprado: { opacity: 0.6 },
  checkbox: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: Colors.borda, justifyContent: 'center', alignItems: 'center' },
  checkboxChecked: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  itemEmoji: { fontSize: 22, width: 30, textAlign: 'center' },
  qtdBadge: { backgroundColor: Colors.verdeLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  qtdBadgeText: { fontSize: 11, color: Colors.verdeDark, fontWeight: '500' },
  qtdRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  qtdBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.verdeLight, justifyContent: 'center', alignItems: 'center' },
  qtdNum: { fontSize: 18, fontWeight: '500', color: Colors.texto, minWidth: 40, textAlign: 'center' },
  itemInfo: { flex: 1 },
  itemNome: { fontSize: 14, fontWeight: '500', color: Colors.texto },
  itemNomeComprado: { textDecorationLine: 'line-through', color: Colors.textoSecundario },
  itemCat: { fontSize: 11, color: Colors.textoSecundario, marginTop: 2 },
  despensaBadge: { backgroundColor: Colors.verdeLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  despensaBadgeText: { fontSize: 10, color: Colors.verdeDark, fontWeight: '500' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { backgroundColor: Colors.branco, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 36 },
  modalHandle: { width: 36, height: 4, backgroundColor: Colors.borda, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '500', color: Colors.texto, marginBottom: 16 },
  input: { backgroundColor: Colors.creme, borderRadius: 10, borderWidth: 0.5, borderColor: Colors.borda, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: Colors.texto, marginBottom: 16 },
  catLabel: { fontSize: 13, fontWeight: '500', color: Colors.texto, marginBottom: 10 },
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
