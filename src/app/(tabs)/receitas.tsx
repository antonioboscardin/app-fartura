import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, Alert, TextInput,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { useDespensaStore } from '@/store/despensaStore';
import { useComprasStore } from '@/store/comprasStore';
import { useAuthStore } from '@/store/authStore';
import { useFavoritosStore } from '@/store/favoritosStore';
import { usePremiumStore, LIMITE_FREE } from '@/store/premiumStore';
import { buscarPorIngredientes, ReceitaComMatch } from '@/services/buscaReceitas';
import { Receita, todasReceitas } from '@/data/indexReceitas';
import { CATEGORIAS_ALIMENTO } from '@/constants/categorias';
import { COZINHAS_DISPONIVEIS } from '@/constants/cozinhas';

// 'Todos' e 'Favoritos' fixos + categorias reais do banco de receitas
const FILTROS = ['Todos', 'Favoritos', 'Pratos principais', 'Rápidas', 'Saladas', 'Doces', 'Bebidas', 'Acompanhamentos', 'Lanches', 'Sopas'];
const COZINHAS = COZINHAS_DISPONIVEIS;

const CATEGORIAS_PRATO = [
  { nome: 'Carnes', emoji: '🍖', tag: 'carnes' },
  { nome: 'Peixes', emoji: '🐟', tag: 'peixe' },
  { nome: 'Saladas', emoji: '🥗', tag: 'saladas' },
  { nome: 'Massas', emoji: '🍝', tag: 'massa' },
  { nome: 'Curry', emoji: '🍛', tag: 'curry' },
  { nome: 'Japonesa', emoji: '🍣', tag: 'japones' },
  { nome: 'Sobremesas', emoji: '🍰', tag: 'sobremesa' },
  { nome: 'Vegetariano', emoji: '🌿', tag: 'vegetariano' },
  { nome: 'Grelhados', emoji: '🔥', tag: 'grelhado' },
  { nome: 'Ensopados', emoji: '🫕', tag: 'ensopado' },
  { nome: 'Assados', emoji: '🥘', tag: 'assado' },
];

export default function ReceitasScreen() {
  const { itens: itensDespensa, carregado, carregar } = useDespensaStore();
  const { itens: itensCompras, adicionarItem: adicionarCompra, carregado: comprasCarregado, carregar: carregarCompras } = useComprasStore();
  const { user } = useAuthStore();
  const { ids: favoritos, alternarFavorito, isFavorito } = useFavoritosStore();
  const { isPremium } = usePremiumStore();
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [resultados, setResultados] = useState<ReceitaComMatch[]>([]);
  const [buscou, setBuscou] = useState(false);
  const [receitaAberta, setReceitaAberta] = useState<Receita | null>(null);
  const [filtroAtivo, setFiltroAtivo] = useState('Todos');
  const [cozinhaAtiva, setCozinhaAtiva] = useState<string | null>(null);
  const [categoriaAtiva, setCategoriaAtiva] = useState<string | null>(null);
  const [modoExplorar, setModoExplorar] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [buscou]);

  useEffect(() => {
    if (!carregado) carregar(user?.id);
    if (!comprasCarregado) carregarCompras(user?.id);
  }, [carregado, carregar, comprasCarregado, carregarCompras, user?.id]);

  const itensAlimento = useMemo(
    () => itensDespensa.filter(i => CATEGORIAS_ALIMENTO.includes(i.categoria)),
    [itensDespensa]
  );

  // Re-seleciona tudo quando a despensa muda (ajuste durante a renderização —
  // padrão recomendado pelo React em vez de setState dentro de useEffect)
  const [prevAlimentos, setPrevAlimentos] = useState<typeof itensAlimento | null>(null);
  if (itensAlimento !== prevAlimentos) {
    setPrevAlimentos(itensAlimento);
    setSelecionados(itensAlimento.map(i => i.nome));
    setBuscou(false);
    setResultados([]);
  }

  const handleBuscar = () => {
    if (modoExplorar) {
      setResultados(todasReceitas.map(r => ({
        receita: r,
        qtdMatch: r.ingredientesChave.length,
        totalChave: r.ingredientesChave.length,
        faltando: [],
      })));
      setBuscou(true);
      setFiltroAtivo('Todos');
      setCozinhaAtiva(null);
      setCategoriaAtiva(null);
      setBuscaTexto('');
      return;
    }
    const limite = isPremium ? 64 : LIMITE_FREE.receitasSugeridas;
    const found = buscarPorIngredientes(selecionados, limite);
    setResultados(found);
    setBuscou(true);
    setFiltroAtivo('Todos');
    setCozinhaAtiva(null);
  };

  const toggleIngrediente = (nome: string) => {
    setSelecionados(prev =>
      prev.includes(nome) ? prev.filter(n => n !== nome) : [...prev, nome]
    );
    setBuscou(false);
  };

  const handleAdicionarFaltando = async (faltando: string[]) => {
    // Evita duplicar itens que já estão na lista de compras
    const existentes = itensCompras.map(i => i.nome.toLowerCase().trim());
    const novos = faltando.filter(n => !existentes.includes(n.toLowerCase().trim()));
    for (const nome of novos) {
      await adicionarCompra(nome, 'Outros', '📦', 1, 'un', user?.id);
    }
    setReceitaAberta(null);
    if (novos.length === 0) {
      Alert.alert('Já na lista', 'Todos os itens faltando já estão na sua lista de compras.');
    } else {
      Alert.alert('Adicionado! 🛒', `${novos.length} item(s) adicionado(s) à lista de compras!`);
    }
  };

  const receitasFiltradas = useMemo(() => {
    let resultado = resultados;
    // No modo Explorar, filtrar por busca de texto se houver
    if (modoExplorar && buscaTexto.trim()) {
      const termo = buscaTexto.toLowerCase().trim();
      resultado = resultado.filter(r =>
        r.receita.nome.toLowerCase().includes(termo) ||
        r.receita.descricao.toLowerCase().includes(termo) ||
        r.receita.ingredientes.some(ing => ing.toLowerCase().includes(termo))
      );
    }
    if (modoExplorar) {
      return resultado;
    }
    // Modo normal: filtrar por abas de categoria, cozinha e despensa
    return resultado.filter((r) => {
      if (filtroAtivo === 'Favoritos' && !favoritos.includes(r.receita.id)) return false;
      if (cozinhaAtiva && r.receita.cozinha !== cozinhaAtiva) return false;
      if (filtroAtivo !== 'Todos' && filtroAtivo !== 'Favoritos' && r.receita.categoria !== filtroAtivo) return false;
      if (categoriaAtiva && !r.receita.tags.includes(categoriaAtiva)) return false;
      return true;
    });
  }, [resultados, filtroAtivo, cozinhaAtiva, categoriaAtiva, favoritos, modoExplorar, buscaTexto]);

  const receitasFavoritasDiretas = useMemo(
    () => todasReceitas.filter((r) => favoritos.includes(r.id)),
    [favoritos]
  );

  if (itensAlimento.length === 0) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.header}><Text style={s.title}>Receitas</Text></View>
        <View style={s.empty}>
          <Ionicons name="restaurant-outline" size={52} color={Colors.borda} />
          <Text style={s.emptyTitle}>Nenhum alimento na despensa</Text>
          <Text style={s.emptyText}>Adicione alimentos na Despensa para descobrir o que você pode cozinhar</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Shimmer loading para estado inicial
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  const shimmerStyle = {
    transform: [{ translateX: shimmerAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['-200%', '200%'],
    })}],
  };

  if (!carregado) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.header}>
          <Text style={s.title}>Receitas</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ width: 280, backgroundColor: Colors.branco, borderRadius: 10, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: Colors.borda }}>
              <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: Colors.verdeLight, marginBottom: 8 }} />
              <View style={{ height: 16, width: '60%', backgroundColor: Colors.verdeLight, borderRadius: 4, marginBottom: 6 }} />
              <View style={{ height: 10, width: '80%', backgroundColor: Colors.verdeLight, borderRadius: 4 }} />
              <View style={{ height: 10, width: '50%', backgroundColor: Colors.verdeLight, borderRadius: 4 }} />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

        <View style={s.header}>
          <Text style={s.title}>Receitas</Text>
          {buscou && (
            <TouchableOpacity onPress={() => { setResultados([]); setBuscou(false); }}>
              <Text style={{ fontSize: 13, color: Colors.textoSecundario }}>Limpar busca</Text>
            </TouchableOpacity>
          )}
          {!modoExplorar && (
            <TouchableOpacity onPress={() => { setModoExplorar(true); setResultados([]); setBuscou(true); setFiltroAtivo('Todos'); setCozinhaAtiva(null); setCategoriaAtiva(null); }}>
              <Text style={{ fontSize: 13, color: Colors.verde }}>Explorar tudo</Text>
            </TouchableOpacity>
          )}
          {modoExplorar && (
            <TouchableOpacity onPress={() => { setModoExplorar(false); setResultados([]); setBuscou(false); }}>
              <Text style={{ fontSize: 13, color: Colors.textoSecundario }}>Voltar à despensa</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Favoritos rápidos — só aparece quando não buscou ainda */}
        {!buscou && receitasFavoritasDiretas.length > 0 && (
          <>
            <Text style={s.sectionLabel}>Seus favoritos</Text>
            {receitasFavoritasDiretas.map(receita => (
              <TouchableOpacity
                key={receita.id}
                style={s.favCard}
                onPress={() => setReceitaAberta(receita)}
                activeOpacity={0.8}
              >
                <Text style={s.favEmoji}>{receita.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.favNome}>{receita.nome}</Text>
                  <Text style={s.favCat}>{receita.categoria} · {receita.tempo}</Text>
                </View>
                <Ionicons name="heart" size={16} color={Colors.laranja} />
              </TouchableOpacity>
            ))}
          </>
        )}

        <Text style={s.sectionLabel}>Ingredientes disponíveis</Text>
        <View style={s.chipsContainer}>
          {itensAlimento.map(item => {
            const ativo = selecionados.includes(item.nome);
            return (
              <TouchableOpacity
                key={item.id}
                style={[s.chip, ativo && s.chipAtivo]}
                onPress={() => toggleIngrediente(item.nome)}
              >
                <Text style={s.chipEmoji}>{item.categoriaEmoji}</Text>
                <Text style={[s.chipNome, ativo && s.chipNomeAtivo]}>{item.nome}</Text>
                {ativo && <Ionicons name="checkmark-circle" size={14} color={Colors.verde} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Filtro por cozinha */}
        <Text style={s.sectionLabel}>Cozinha</Text>
        <View style={s.chipsContainer}>
          {COZINHAS.map((c) => {
            const ativo = cozinhaAtiva === c.nome;
            return (
              <TouchableOpacity
                key={c.nome}
                style={[s.chip, ativo && s.chipAtivo]}
                onPress={() => setCozinhaAtiva(ativo ? null : c.nome)}
              >
                <Text style={s.chipEmoji}>{c.emoji}</Text>
                <Text style={[s.chipNome, ativo && s.chipNomeAtivo]}>{c.nome}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Filtro por categoria de prato */}
        <Text style={s.sectionLabel}>Categoria</Text>
        <View style={s.chipsContainer}>
          {CATEGORIAS_PRATO.map((cat) => {
            const ativo = categoriaAtiva === cat.tag;
            return (
              <TouchableOpacity
                key={cat.nome}
                style={[s.chip, ativo && s.chipAtivo]}
                onPress={() => setCategoriaAtiva(ativo ? null : cat.tag)}
              >
                <Text style={s.chipEmoji}>{cat.emoji}</Text>
                <Text style={[s.chipNome, ativo && s.chipNomeAtivo]}>{cat.nome}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {!modoExplorar ? (
          <TouchableOpacity
            style={[s.buscarBtn, selecionados.length === 0 && { opacity: 0.4 }]}
            onPress={handleBuscar}
            disabled={selecionados.length === 0}
          >
            <Ionicons name="search" size={18} color={Colors.branco} />
            <Text style={s.buscarText}>
              {buscou ? 'Buscar novamente' : 'Ver receitas que posso fazer'}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={s.buscarRow}>
            <TextInput
              style={s.buscaInput}
              placeholder="Buscar receitas por nome..."
              value={buscaTexto}
              onChangeText={setBuscaTexto}
              placeholderTextColor={Colors.textoSecundario}
            />
            <TouchableOpacity style={s.btnLimparBusca} onPress={() => setBuscaTexto('')}>
              <Ionicons name="close-circle" size={20} color={Colors.borda} />
            </TouchableOpacity>
          </View>
        )}
        {buscou && resultados.length === 0 && (
          <View style={s.semResultado}>
            <Text style={s.semResultadoText}>
              {modoExplorar ? 'Nenhuma receita encontrada' : 'Nenhuma receita encontrada.'}
            </Text>
            {!modoExplorar && (
              <Text style={s.semResultadoSub}>Tente selecionar mais ingredientes.</Text>
            )}
          </View>
        )}

        {/* Category filter tabs */}
        {resultados.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filtrosScroll} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            {FILTROS.filter(f =>
              f === 'Todos' ||
              f === 'Favoritos' ||
              resultados.some(r => r.receita.categoria === f)
            ).map(filtro => (
              <TouchableOpacity
                key={filtro}
                style={[s.filtroChip, filtroAtivo === filtro && s.filtroChipAtivo]}
                onPress={() => setFiltroAtivo(filtro)}
              >
                {filtro === 'Favoritos' && (
                  <Ionicons name={filtroAtivo === 'Favoritos' ? 'heart' : 'heart-outline'} size={12} color={filtroAtivo === 'Favoritos' ? Colors.branco : Colors.textoSecundario} />
                )}
                <Text style={[s.filtroText, filtroAtivo === filtro && s.filtroTextAtivo]}>{filtro}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {receitasFiltradas.length > 0 && (
          <>
            <Text style={[s.sectionLabel, { marginTop: 16 }]}>
              {receitasFiltradas.length} receita(s) encontrada(s)
            </Text>
            {receitasFiltradas.map(({ receita, qtdMatch, totalChave, faltando }) => (
              <RecipeCard
                key={receita.id}
                receita={receita}
                qtdMatch={qtdMatch}
                totalChave={totalChave}
                faltando={faltando}
                onPress={() => setReceitaAberta(receita)}
              />
            ))}
          </>
        )}

        {buscou && resultados.length > 0 && receitasFiltradas.length === 0 && (
          <View style={s.semResultado}>
            <Text style={s.semResultadoText}>Nenhuma receita nessa categoria.</Text>
          </View>
        )}

      </ScrollView>

      {/* Recipe modal */}
      <Modal visible={receitaAberta !== null} animationType="slide">
        {receitaAberta && (
          <SafeAreaView style={s.modalContainer}>
            <View style={s.modalHeader}>
              <TouchableOpacity onPress={() => setReceitaAberta(null)} style={s.modalBack}>
                <Ionicons name="arrow-back" size={22} color={Colors.texto} />
              </TouchableOpacity>
              <Text style={s.modalTitulo} numberOfLines={1}>{receitaAberta.nome}</Text>
              {receitaAberta.cozinha && (
                <View style={s.cozinhaBadge}>
                  <Text style={s.cozinhaBadgeText}>{receitaAberta.paisEmoji} {receitaAberta.cozinha}</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => alternarFavorito(receitaAberta.id)}
                style={s.modalBack}
              >
                <Ionicons
                  name={isFavorito(receitaAberta.id) ? 'heart' : 'heart-outline'}
                  size={22}
                  color={isFavorito(receitaAberta.id) ? Colors.laranja : Colors.texto}
                />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.modalScroll}>
              <Text style={s.modalEmoji}>{receitaAberta.emoji}</Text>

              <View style={s.modalMeta}>
                <View style={s.metaItem}>
                  <Ionicons name="time-outline" size={14} color={Colors.textoSecundario} />
                  <Text style={s.metaTexto}>{receitaAberta.tempo}</Text>
                </View>
                <View style={s.metaItem}>
                  <Ionicons name="people-outline" size={14} color={Colors.textoSecundario} />
                  <Text style={s.metaTexto}>{receitaAberta.porcoes}</Text>
                </View>
                <Text style={[s.dificuldadeTexto, { color: Colors.verde }]}>{receitaAberta.dificuldade}</Text>
              </View>

              <Text style={s.modalDescricao}>{receitaAberta.descricao}</Text>

              {receitaAberta.sobre && (
                <View style={s.sobreBox}>
                  <Text style={s.sobreTitulo}>Sobre</Text>
                  <Text style={s.sobreTexto}>{receitaAberta.sobre}</Text>
                </View>
              )}

              {/* Add missing to shopping list */}
              {(() => {
                const result = resultados.find(r => r.receita.id === receitaAberta.id);
                if (!result || result.faltando.length === 0) return null;
                return (
                  <TouchableOpacity
                    style={s.addFaltandoBtn}
                    onPress={() => handleAdicionarFaltando(result.faltando)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="cart-outline" size={18} color={Colors.laranjaDark} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.addFaltandoTitle}>Adicionar ingredientes faltando</Text>
                      <Text style={s.addFaltandoSub}>{result.faltando.join(', ')}</Text>
                    </View>
                    <Ionicons name="add-circle" size={20} color={Colors.laranjaDark} />
                  </TouchableOpacity>
                );
              })()}

              <Text style={s.modalSecaoTitulo}>Ingredientes</Text>
              {receitaAberta.ingredientes.map((ing, i) => (
                <View key={i} style={s.ingRow}>
                  <View style={s.ingDot} />
                  <Text style={s.ingText}>{ing}</Text>
                </View>
              ))}

              <Text style={s.modalSecaoTitulo}>Modo de Preparo</Text>
              {receitaAberta.modoPreparo.map((passo, i) => (
                <View key={i} style={s.passoRow}>
                  <View style={s.passoNum}>
                    <Text style={s.passoNumText}>{i + 1}</Text>
                  </View>
                  <Text style={s.passoText}>{passo}</Text>
                </View>
              ))}
              <View style={{ height: 40 }} />
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const corCategoria = (categoria: string): string => {
  const map: Record<string, string> = {
    Carnes: '#E74C3C',
    Laticínios: '#9B59B6',
    Ovos: '#F1C40F',
    Verduras: '#27AE60',
    Frutas: '#E67E22',
    Grãos: '#F39C12',
    Bebidas: '#3498DB',
    Acompanhamentos: '#95A5A6',
    Lanches: '#E67E22',
    Sobremesas: '#D35400',
    Sopas: '#2ECC71',
  };
  return map[categoria] || Colors.texto;
};

const corDificuldade = (dificuldade: string): string => {
  switch (dificuldade) {
    case 'Fácil': return '#27AE60';
    case 'Médio': return '#F39C12';
    case 'Difícil': return '#E74C3C';
    default: return Colors.textoSecundario;
  }
};

function RecipeCard({ receita, qtdMatch, totalChave, faltando, onPress }: { receita: Receita; qtdMatch: number; totalChave: number; faltando: string[]; onPress: () => void }) {
  const { alternarFavorito, isFavorito } = useFavoritosStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleHeartPress = () => {
    Animated.spring(scaleAnim, {
      toValue: 1.3,
      useNativeDriver: true,
    }).start(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    });
    alternarFavorito(receita.id);
  };

  return (
    <Animated.View
      key={receita.id}
      style={[
        s.receitaCard,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <View style={[s.faixaCategoria, { backgroundColor: corCategoria(receita.categoria) }]} />
      <View style={s.receitaCardTop}>
        <Text style={s.receitaEmoji}>{receita.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.receitaNome}>{receita.nome}</Text>
          {receita.cozinha && receita.cozinha !== 'Brasileira' && (
            <View style={s.badgeInternacional}>
              <Text style={s.badgeInternacionalTexto}>🆕 Internacional</Text>
            </View>
          )}
          {receita.cozinha && (
            <View style={s.cozinhaBadge}>
              <Text style={s.cozinhaBadgeText}>{receita.paisEmoji} {receita.cozinha}</Text>
            </View>
          )}
          <Text style={s.receitaCategoria}>{receita.categoria}</Text>
        </View>
        <TouchableOpacity
          onPress={handleHeartPress}
          style={s.heartBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={isFavorito(receita.id) ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorito(receita.id) ? Colors.laranja : Colors.borda}
            style={{ transform: [{ scale: scaleAnim }] }}
          />
        </TouchableOpacity>
        <View style={s.matchBadge}>
          <Text style={s.matchText}>{qtdMatch}/{totalChave}</Text>
        </View>
      </View>

      <View style={s.receitaMeta}>
        <View style={s.metaItem}>
          <Ionicons name="time-outline" size={12} color={Colors.textoSecundario} />
          <Text style={s.metaTexto}>{receita.tempo}</Text>
        </View>
        <View style={s.metaItem}>
          <Ionicons name="people-outline" size={12} color={Colors.textoSecundario} />
          <Text style={s.metaTexto}>{receita.porcoes}</Text>
        </View>
        <View style={s.dificuldadeBadge}>
          <Text style={{ ...s.dificuldadeTexto, color: corDificuldade(receita.dificuldade) }}>{receita.dificuldade}</Text>
        </View>
      </View>

      <Text style={s.receitaDescricao}>{receita.descricao}</Text>

      {faltando.length > 0 && (
        <View style={s.faltandoRow}>
          <Ionicons name="cart-outline" size={12} color={Colors.laranja} />
          <Text style={s.faltandoText} numberOfLines={1}>
            Falta: {faltando.join(', ')}
          </Text>
        </View>
      )}

      <View style={s.verBtn}>
        <Text style={s.verBtnText}>Ver receita completa</Text>
        <Ionicons name="chevron-forward" size={14} color={Colors.verde} />
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.creme },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: '500', color: Colors.texto },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '500', color: Colors.textoSecundario },
  emptyText: { fontSize: 13, color: Colors.textoSecundario, textAlign: 'center', lineHeight: 20 },
  sectionLabel: { fontSize: 13, fontWeight: '500', color: Colors.textoSecundario, paddingHorizontal: 16, marginBottom: 10 },
  favCard: { marginHorizontal: 16, marginBottom: 8, backgroundColor: Colors.branco, borderRadius: 12, borderWidth: 0.5, borderColor: Colors.borda, flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  favEmoji: { fontSize: 24, width: 32, textAlign: 'center' },
  favNome: { fontSize: 13, fontWeight: '500', color: Colors.texto },
  favCat: { fontSize: 11, color: Colors.textoSecundario, marginTop: 1 },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, borderWidth: 0.5, borderColor: Colors.borda, backgroundColor: Colors.branco },
  chipAtivo: { backgroundColor: Colors.verdeLight, borderColor: Colors.verde },
  chipEmoji: { fontSize: 13 },
  chipNome: { fontSize: 12, color: Colors.textoSecundario },
  chipNomeAtivo: { color: Colors.verdeDark, fontWeight: '500' },
  buscarBtn: { marginHorizontal: 16, backgroundColor: Colors.verde, borderRadius: 12, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buscarText: { fontSize: 15, fontWeight: '500', color: Colors.branco },
  semResultado: { alignItems: 'center', padding: 24, gap: 6 },
  semResultadoText: { fontSize: 15, fontWeight: '500', color: Colors.texto },
  semResultadoSub: { fontSize: 13, color: Colors.textoSecundario },
  filtrosScroll: { marginTop: 16, marginBottom: 4 },
  filtroChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 0.5, borderColor: Colors.borda, backgroundColor: Colors.branco },
  filtroChipAtivo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  filtroText: { fontSize: 12, color: Colors.textoSecundario },
  filtroTextAtivo: { color: Colors.branco, fontWeight: '500' },
  receitaCard: { marginHorizontal: 16, marginBottom: 12, backgroundColor: Colors.branco, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.borda, padding: 14 },
  receitaCardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  receitaEmoji: { fontSize: 28 },
  receitaNome: { fontSize: 15, fontWeight: '500', color: Colors.texto },
  receitaCategoria: { fontSize: 11, color: Colors.textoSecundario, marginTop: 1 },
  heartBtn: { padding: 4 },
  matchBadge: { backgroundColor: Colors.verdeLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  matchText: { fontSize: 11, color: Colors.verdeDark, fontWeight: '500' },
  receitaMeta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaTexto: { fontSize: 12, color: Colors.textoSecundario },
  dificuldadeBadge: { backgroundColor: Colors.verdeLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  dificuldadeTexto: { fontSize: 11, color: Colors.verdeDark, fontWeight: '500' },
  receitaDescricao: { fontSize: 13, color: Colors.textoSecundario, lineHeight: 18, marginBottom: 8 },
  faltandoRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  faltandoText: { fontSize: 12, color: Colors.laranjaDark, flex: 1 },
  verBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 3, paddingTop: 8, borderTopWidth: 0.5, borderTopColor: Colors.borda },
  verBtnText: { fontSize: 13, color: Colors.verde, fontWeight: '500' },
  modalContainer: { flex: 1, backgroundColor: Colors.creme },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.borda, backgroundColor: Colors.branco },
  modalBack: { width: 36, height: 36, justifyContent: 'center' },
  modalTitulo: { flex: 1, fontSize: 16, fontWeight: '500', color: Colors.texto, textAlign: 'center' },
  modalEmoji: { fontSize: 48, textAlign: 'center', marginVertical: 16 },
  modalScroll: { padding: 16 },
  modalMeta: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 12 },
  modalDescricao: { fontSize: 14, color: Colors.textoSecundario, lineHeight: 20, marginBottom: 16, fontStyle: 'italic' },
  addFaltandoBtn: { backgroundColor: Colors.laranjaLight, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20, borderWidth: 0.5, borderColor: Colors.laranja },
  addFaltandoTitle: { fontSize: 13, fontWeight: '500', color: Colors.laranjaDark },
  addFaltandoSub: { fontSize: 11, color: Colors.laranjaDark, marginTop: 2, opacity: 0.8 },
  modalSecaoTitulo: { fontSize: 16, fontWeight: '500', color: Colors.texto, marginBottom: 12, marginTop: 4 },
  ingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  ingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.verde, flexShrink: 0 },
  ingText: { fontSize: 14, color: Colors.texto, flex: 1 },
  passoRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  passoNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.verde, justifyContent: 'center', alignItems: 'center', flexShrink: 0, marginTop: 1 },
  passoNumText: { fontSize: 12, fontWeight: '500', color: Colors.branco },
  passoText: { flex: 1, fontSize: 14, color: Colors.texto, lineHeight: 22 },
  faixaCategoria: { width: 6 },
  cozinhaBadge: { backgroundColor: Colors.verdeLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  cozinhaBadgeText: { fontSize: 10, color: Colors.verdeDark, fontWeight: '500' },
  badgeInternacional: { backgroundColor: Colors.laranjaLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginTop: 4 },
  badgeInternacionalTexto: { fontSize: 10, color: Colors.laranjaDark, fontWeight: '500' },
  sobreBox: { backgroundColor: Colors.verdeLight, borderRadius: 12, padding: 14, marginTop: 16, borderWidth: 0.5, borderColor: Colors.verde },
  sobreTitulo: { fontSize: 14, fontWeight: '500', color: Colors.verdeDark, marginBottom: 6 },
  sobreTexto: { fontSize: 13, color: Colors.texto, lineHeight: 20 },
  buscarRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginTop: 10 },
  buscaInput: { flex: 1, backgroundColor: Colors.branco, borderRadius: 10, borderWidth: 0.5, borderColor: Colors.borda, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: Colors.texto },
  btnLimparBusca: { padding: 8 },
});