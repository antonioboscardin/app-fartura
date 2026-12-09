import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { useDespensaStore } from '@/store/despensaStore';
import { useComprasStore } from '@/store/comprasStore';
import { useAuthStore } from '@/store/authStore';
import { usePremiumStore, LIMITE_FREE } from '@/store/premiumStore';
import { buscarPorIngredientes } from '@/services/buscaReceitas';
import { CATEGORIAS_ALIMENTO, SINONIMOS_CATEGORIA } from '@/constants/categorias';
import { todasReceitas, type Receita } from '@/data/indexReceitas';
import { TEMPEROS_CASEIROS } from '@/data/temperosCaseiros';
export default function HomeScreen() {
  const { itens: itensDespensa, carregado: despensaCarregada, carregar: carregarDespensa } = useDespensaStore();
  const { itens: itensCompras, carregado: comprasCarregada, carregar: carregarCompras } = useComprasStore();
  const user = useAuthStore((s) => s.user);
  const isPremium = usePremiumStore(s => s.isPremium);
  const [receitaDoDia, setReceitaDoDia] = useState<Receita | null>(null);
  const [temperoDoDia, setTemperoDoDia] = useState<any>(null);
  useEffect(() => {
    if (!despensaCarregada) carregarDespensa(user?.id);
    if (!comprasCarregada) carregarCompras(user?.id);
  }, [despensaCarregada, carregarDespensa, comprasCarregada, carregarCompras, user?.id]);
  useEffect(() => {
    const receitaAleatoria = todasReceitas[Math.floor(Math.random() * todasReceitas.length)];
    setReceitaDoDia(receitaAleatoria);
    const temperoAleatorio = TEMPEROS_CASEIROS[Math.floor(Math.random() * TEMPEROS_CASEIROS.length)];
    setTemperoDoDia(temperoAleatorio);
  }, []);
  const comprasPendentes = itensCompras.filter((i) => !i.comprado).length;
  const itensAlimento = itensDespensa.filter((i) => CATEGORIAS_ALIMENTO.includes(i.categoria));
  const termosParaBusca = itensAlimento.flatMap(item => {
    const sinonimos = SINONIMOS_CATEGORIA[item.categoria] ?? [];
    return [item.nome, ...sinonimos];
  });
  const receitasSugeridas = itensAlimento.length > 0
    ? buscarPorIngredientes(termosParaBusca, isPremium ? 3 : Math.min(3, LIMITE_FREE.receitasSugeridas))
    : [];
  return (
    <SafeAreaView style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={s.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={s.logoMark}><Text style={{ fontSize: 14 }}>🌿</Text></View>
            <Text style={s.logoText}>Fartura</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/perfil')}>
            <View style={s.avatar}><Text style={s.avatarText}>A</Text></View>
          </TouchableOpacity>
        </View>
        {/* Receita do dia */}
        {receitaDoDia && (
          <TouchableOpacity style={s.receitaDoDiaCard} onPress={() => router.push('/receitas')} activeOpacity={0.8}>
            <View style={s.receitaDoDiaEmoji}>
              {receitaDoDia.emoji}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.receitaDoDiaTitulo}>{receitaDoDia.nome}</Text>
              <Text style={s.receitaDoDiaCategoria}>{receitaDoDia.categoria} • {receitaDoDia.tempo}</Text>
            </View>
            <Text style={s.sectionLink}>Ver receita</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.verde} />
          </TouchableOpacity>
        )}
        {/* Dica do dia */}
        {temperoDoDia && (
          <TouchableOpacity style={s.dicaDoDiaCard} activeOpacity={0.8}>
            <View style={s.dicaDoDiaEmoji}><Text style={{ fontSize: 28 }}>💡</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={s.dicaDoDiaTitulo}>Dica do dia</Text>
              <Text style={s.dicaDoDiaTexto}>{temperoDoDia.nome}: ${temperoDoDia.sobre.substring(0, 80)}...</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
          </TouchableOpacity>
        )}
        <View style={s.metricRow}>
          <TouchableOpacity style={[s.metricCard, { backgroundColor: Colors.verdeLight }]} onPress={() => router.push('/despensa')} activeOpacity={0.8}>
            <Text style={[s.metricLabel, { color: Colors.verdeDark }]}>Despensa</Text>
            <Text style={[s.metricNum, { color: Colors.verdeDark }]}>{itensDespensa.length}</Text>
            <Text style={[s.metricSub, { color: Colors.verde }]}>{itensDespensa.length === 1 ? 'item em casa' : 'itens em casa'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.metricCard, { backgroundColor: Colors.laranjaLight }]} onPress={() => router.push('/compras')} activeOpacity={0.8}>
            <Text style={[s.metricLabel, { color: Colors.laranjaDark }]}>Compras</Text>
            <Text style={[s.metricNum, { color: Colors.laranjaDark }]}>{comprasPendentes}</Text>
            <Text style={[s.metricSub, { color: Colors.laranja }]}>{comprasPendentes === 1 ? 'item faltando' : 'itens faltando'}</Text>
          </TouchableOpacity>
        </View>
        {itensAlimento.length === 0 ? (
          <TouchableOpacity style={s.emptyCard} onPress={() => router.push('/despensa')} activeOpacity={0.8}>
            <Text style={s.emptyCardEmoji}>🛒</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.emptyCardTitle}>Adicione itens à despensa</Text>
              <Text style={s.emptyCardSub}>e descubra receitas que você pode fazer agora</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
          </TouchableOpacity>
        ) : receitasSugeridas.length === 0 ? (
          <TouchableOpacity style={s.emptyCard} onPress={() => router.push('/receitas')} activeOpacity={0.8}>
            <Text style={s.emptyCardEmoji}>🍳</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.emptyCardTitle}>Buscar receitas com esses ingredientes</Text>
              <Text style={s.emptyCardSub}>Veja o que você pode cozinhar agora</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
          </TouchableOpacity>
        ) : (
          <>
            <View style={s.sectionRow}>
              <Text style={s.sectionTitle}>O que fazer hoje?</Text>
              <TouchableOpacity onPress={() => router.push('/receitas')}>
                <Text style={s.sectionLink}>Ver todas</Text>
              </TouchableOpacity>
            </View>
            {receitasSugeridas.length >= 2 && (
              <View style={s.recipeGrid}>
                {receitasSugeridas.slice(0, 2).map(({ receita }) => (
                  <TouchableOpacity key={receita.id} style={s.recipeCard} activeOpacity={0.8} onPress={() => router.push('/receitas')}>
                    <View style={[s.recipeImg, { backgroundColor: Colors.verdeCard }]}>
                      <Text style={{ fontSize: 32 }}>{receita.emoji}</Text>
                    </View>
                    <View style={{ padding: 9 }}>
                      <Text style={s.recipeName} numberOfLines={2}>{receita.nome}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                        <Ionicons name="time-outline" size={11} color={Colors.textoSecundario} />
                        <Text style={s.recipeTime}>{receita.tempo}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {receitasSugeridas.length >= 3 && (() => {
              const { receita, qtdMatch, totalChave, faltando } = receitasSugeridas[2];
              return (
                <TouchableOpacity style={s.wideCard} activeOpacity={0.8} onPress={() => router.push('/receitas')}>
                  <View style={[s.wideImg, { backgroundColor: Colors.laranjaCard }]}>
                    <Text style={{ fontSize: 26 }}>{receita.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.wideName} numberOfLines={1}>{receita.nome}</Text>
                    <Text style={{ fontSize: 10, color: Colors.verde, marginBottom: 3 }}>
                      Você tem {qtdMatch} de {totalChave} ingredientes
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                      <Ionicons name="time-outline" size={11} color={Colors.textoSecundario} />
                      <Text style={s.recipeTime}>{receita.tempo}</Text>
                      {faltando.length > 0 && (
                        <Text style={{ fontSize: 10, color: Colors.laranja }}>
                          {' · '}+ {faltando.length} {faltando.length === 1 ? 'item' : 'itens'}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
                </TouchableOpacity>
              );
            })()}
            {receitasSugeridas.length === 1 && (
              <TouchableOpacity style={s.emptyCard} onPress={() => router.push('/despensa')} activeOpacity={0.8}>
                <Text style={s.emptyCardEmoji}>➕</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.emptyCardTitle}>Adicione mais itens</Text>
                  <Text style={s.emptyCardSub}>para ver mais sugestões de receitas</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
              </TouchableOpacity>
            )}
          </>
        )}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Ações rápidas</Text>
        </View>
        <View style={s.actionsRow}>
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/despensa')} activeOpacity={0.8}>
            <Ionicons name="add-circle" size={24} color={Colors.verde} />
            <Text style={s.actionText}>Adicionar{'\n'}à despensa</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/compras')} activeOpacity={0.8}>
            <Ionicons name="cart" size={24} color={Colors.laranja} />
            <Text style={s.actionText}>Ir às{'\n'}compras</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/receitas')} activeOpacity={0.8}>
            <Ionicons name="restaurant" size={24} color={Colors.verde} />
            <Text style={s.actionText}>Buscar{'\n'}receitas</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.creme },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  logoMark: { width: 28, height: 28, backgroundColor: Colors.verde, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  logoText: { fontSize: 22, fontWeight: '500', color: Colors.texto, letterSpacing: -0.3 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.verdeLight, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 13, fontWeight: '500', color: Colors.verde },
  metricRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 16 },
  metricCard: { flex: 1, borderRadius: 14, padding: 14 },
  metricLabel: { fontSize: 11, fontWeight: '500', marginBottom: 3 },
  metricNum: { fontSize: 30, fontWeight: '500', lineHeight: 34 },
  metricSub: { fontSize: 10, marginTop: 3 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '500', color: Colors.texto },
  sectionLink: { fontSize: 13, color: Colors.verde },
  emptyCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.branco, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.borda, flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  emptyCardEmoji: { fontSize: 28 },
  emptyCardTitle: { fontSize: 14, fontWeight: '500', color: Colors.texto },
  emptyCardSub: { fontSize: 12, color: Colors.textoSecundario, marginTop: 2 },
  recipeGrid: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 10 },
  recipeCard: { flex: 1, backgroundColor: Colors.branco, borderRadius: 14, overflow: 'hidden', borderWidth: 0.5, borderColor: Colors.borda },
  recipeImg: { height: 88, justifyContent: 'center', alignItems: 'center' },
  recipeName: { fontSize: 12, fontWeight: '500', color: Colors.texto, marginBottom: 4, lineHeight: 16 },
  recipeTime: { fontSize: 10, color: Colors.textoSecundario },
  wideCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.branco, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.borda, flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12 },
  wideImg: { width: 58, height: 58, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  wideName: { fontSize: 13, fontWeight: '500', color: Colors.texto, marginBottom: 3 },
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginTop: 4 },
  actionCard: { flex: 1, backgroundColor: Colors.branco, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.borda, padding: 14, alignItems: 'center', gap: 8 },
  actionText: { fontSize: 11, color: Colors.texto, textAlign: 'center', lineHeight: 16 },
  receitaDoDiaCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.verde, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  receitaDoDiaEmoji: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', fontSize: 32, width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.verdeDark },
  receitaDoDiaTitulo: { fontSize: 16, fontWeight: '500', color: Colors.branco, marginBottom: 4 },
  receitaDoDiaCategoria: { fontSize: 11, color: Colors.textoSecundario, marginBottom: 8 },
  dicaDoDiaCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.laranjaLight, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  dicaDoDiaEmoji: { fontSize: 32, width: 36 },
  dicaDoDiaTitulo: { fontSize: 16, fontWeight: '500', color: Colors.laranjaDark, marginBottom: 4 },
  dicaDoDiaTexto: { fontSize: 13, color: Colors.laranjaDark, lineHeight: 18 },
});
