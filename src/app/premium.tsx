import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { usePremiumStore } from '@/store/premiumStore';

const BENEFICIOS = [
  { icon: 'infinite-outline', titulo: 'Despensa ilimitada', sub: 'Sem limite de itens cadastrados' },
  { icon: 'restaurant-outline', titulo: 'Receitas ilimitadas', sub: 'Veja todas as sugestões disponíveis' },
  { icon: 'ban-outline', titulo: 'Sem anúncios', sub: 'Experiência limpa, sem interrupções' },
  { icon: 'barcode-outline', titulo: 'Scanner de código de barras', sub: 'Adicione produtos escaneando a embalagem' },
  { icon: 'calendar-outline', titulo: 'Planejamento semanal', sub: 'Monte o cardápio da semana' },
  { icon: 'people-outline', titulo: 'Lista compartilhada', sub: 'Compartilhe com a família em tempo real' },
  { icon: 'heart-outline', titulo: 'Receitas favoritas', sub: 'Salve as receitas que você mais gosta' },
  { icon: 'time-outline', titulo: 'Histórico de receitas', sub: 'Veja o que você já cozinhou' },
];

const PLANOS = [
  {
    id: 'mensal',
    titulo: 'Mensal',
    preco: 'R$ 7,90',
    periodo: '/mês',
    destaque: false,
  },
  {
    id: 'anual',
    titulo: 'Anual',
    preco: 'R$ 49,90',
    periodo: '/ano',
    economia: 'Economize 47%',
    destaque: true,
  },
];

export default function PremiumScreen() {
  const { isPremium, ativarPremium, cancelarPremium } = usePremiumStore();
  const [planSelecionado, setPlanSelecionado] = React.useState('anual');

  const handleAssinar = () => {
    Alert.alert(
      'Em breve! 🌿',
      'O pagamento estará disponível na próxima atualização do app. Por enquanto, você pode ativar o Premium gratuitamente para testar.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Ativar grátis (teste)',
          onPress: async () => {
            await ativarPremium();
            Alert.alert('Premium ativado! 🎉', 'Aproveite todos os benefícios.');
            router.back();
          },
        },
      ]
    );
  };

  const handleCancelar = () => {
    Alert.alert(
      'Cancelar Premium',
      'Você voltará ao plano gratuito e perderá acesso aos benefícios.',
      [
        { text: 'Manter Premium', style: 'cancel' },
        {
          text: 'Cancelar assinatura',
          style: 'destructive',
          onPress: async () => {
            await cancelarPremium();
            router.back();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.texto} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Fartura Premium</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

        {/* Hero */}
        <View style={s.hero}>
          <View style={s.heroEmoji}>
            <Text style={{ fontSize: 36 }}>🌿</Text>
          </View>
          <Text style={s.heroTitle}>
            {isPremium ? 'Você é Premium!' : 'Aproveite tudo sem limites'}
          </Text>
          <Text style={s.heroSub}>
            {isPremium
              ? 'Obrigado por apoiar o Fartura. Você tem acesso a todos os benefícios.'
              : 'Organize sua casa sem restrições e sem anúncios.'}
          </Text>
        </View>

        {/* Benefícios */}
        <View style={s.beneficiosContainer}>
          {BENEFICIOS.map((b, i) => (
            <View key={i} style={s.beneficioRow}>
              <View style={s.beneficioIcon}>
                <Ionicons name={b.icon as any} size={20} color={Colors.verde} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.beneficioTitulo}>{b.titulo}</Text>
                <Text style={s.beneficioSub}>{b.sub}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={18} color={Colors.verde} />
            </View>
          ))}
        </View>

        {/* Planos — só mostrar se não for premium */}
        {!isPremium && (
          <>
            <Text style={s.planosLabel}>Escolha seu plano</Text>
            <View style={s.planosRow}>
              {PLANOS.map(plano => (
                <TouchableOpacity
                  key={plano.id}
                  style={[s.planoCard, planSelecionado === plano.id && s.planoCardAtivo, plano.destaque && s.planoCardDestaque]}
                  onPress={() => setPlanSelecionado(plano.id)}
                  activeOpacity={0.8}
                >
                  {plano.destaque && (
                    <View style={s.planoTag}>
                      <Text style={s.planoTagText}>Mais popular</Text>
                    </View>
                  )}
                  {plano.economia && (
                    <Text style={s.planoEconomia}>{plano.economia}</Text>
                  )}
                  <Text style={s.planoTitulo}>{plano.titulo}</Text>
                  <Text style={s.planoPreco}>{plano.preco}</Text>
                  <Text style={s.planoPeriodo}>{plano.periodo}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={s.assinarBtn} onPress={handleAssinar} activeOpacity={0.85}>
              <Text style={s.assinarBtnText}>Assinar agora</Text>
            </TouchableOpacity>

            <Text style={s.footerNote}>
              Cancele quando quiser. Renovação automática.
            </Text>
          </>
        )}

        {/* Cancelar — só mostrar se for premium */}
        {isPremium && (
          <TouchableOpacity style={s.cancelarBtn} onPress={handleCancelar}>
            <Text style={s.cancelarBtnText}>Cancelar assinatura</Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.creme },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.borda, backgroundColor: Colors.branco },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '500', color: Colors.texto },
  hero: { alignItems: 'center', padding: 24, gap: 10 },
  heroEmoji: { width: 72, height: 72, borderRadius: 20, backgroundColor: Colors.verdeLight, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  heroTitle: { fontSize: 22, fontWeight: '500', color: Colors.texto, textAlign: 'center' },
  heroSub: { fontSize: 14, color: Colors.textoSecundario, textAlign: 'center', lineHeight: 20 },
  beneficiosContainer: { marginHorizontal: 16, backgroundColor: Colors.branco, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.borda, overflow: 'hidden', marginBottom: 20 },
  beneficioRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.borda },
  beneficioIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.verdeLight, justifyContent: 'center', alignItems: 'center' },
  beneficioTitulo: { fontSize: 13, fontWeight: '500', color: Colors.texto, marginBottom: 1 },
  beneficioSub: { fontSize: 11, color: Colors.textoSecundario },
  planosLabel: { fontSize: 13, fontWeight: '500', color: Colors.textoSecundario, paddingHorizontal: 16, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  planosRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 16 },
  planoCard: { flex: 1, backgroundColor: Colors.branco, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.borda, padding: 16, alignItems: 'center', gap: 4, position: 'relative', paddingTop: 20 },
  planoCardAtivo: { borderColor: Colors.verde },
  planoCardDestaque: { borderColor: Colors.verde },
  planoTag: { position: 'absolute', top: -10, backgroundColor: Colors.verde, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  planoTagText: { fontSize: 10, color: Colors.branco, fontWeight: '500' },
  planoEconomia: { fontSize: 10, color: Colors.verde, fontWeight: '500', marginBottom: 2 },
  planoTitulo: { fontSize: 13, fontWeight: '500', color: Colors.texto },
  planoPreco: { fontSize: 22, fontWeight: '500', color: Colors.texto },
  planoPeriodo: { fontSize: 11, color: Colors.textoSecundario },
  assinarBtn: { marginHorizontal: 16, backgroundColor: Colors.verde, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
  assinarBtnText: { fontSize: 16, fontWeight: '500', color: Colors.branco },
  footerNote: { textAlign: 'center', fontSize: 11, color: Colors.textoSecundario, paddingHorizontal: 24 },
  cancelarBtn: { marginHorizontal: 16, marginTop: 8, alignItems: 'center', paddingVertical: 12 },
  cancelarBtnText: { fontSize: 13, color: Colors.textoSecundario, textDecorationLine: 'underline' },
});