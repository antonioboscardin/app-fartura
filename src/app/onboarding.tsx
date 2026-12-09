import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
const { width } = Dimensions.get('window');
const ONBOARDING_KEY = '@fartura:onboarding_done';
const SLIDES = [
  {
    id: '1', emoji: '🧺', titulo: 'Sua despensa digital',
    descricao: 'Registre o que tem em casa e nunca esqueça o que precisa comprar.',
    bg: Colors.verdeLight,
  },
  {
    id: '2', emoji: '🍳', titulo: 'Receitas que você pode fazer',
    descricao: 'Veja só as receitas com ingredientes que você já tem.',
    bg: Colors.laranjaLight,
  },
  {
    id: '3', emoji: '🌍', titulo: '306 receitas de 40 países',
    descricao: 'Do Japão à Jamaica, filtre por cozinha ou categoria.',
    bg: Colors.verdeLight,
  },
  {
    id: '4', emoji: '🛒', titulo: 'Lista de compras inteligente',
    descricao: 'Adicione o que falta direto da receita para a lista.',
    bg: Colors.laranjaLight,
  },
];
export default function OnboardingScreen() {
  const [indiceAtual, setIndiceAtual] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const indice = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndiceAtual(indice);
  };
  const handleProximo = async () => {
    if (indiceAtual < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: indiceAtual + 1, animated: true });
    } else {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      router.replace('/(tabs)' as any);
    }
  };
  const handlePular = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/(tabs)' as any);
  };
  return (
    <View style={s.container}>
      <SafeAreaView style={s.safeTop}>
        <TouchableOpacity style={s.pularBtn} onPress={handlePular}>
          <Text style={s.pularText}>Pular</Text>
        </TouchableOpacity>
      </SafeAreaView>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[s.slide, { width }]}>
            <View style={[s.emojiBox, { backgroundColor: item.bg }]}>
              <Text style={s.emoji}>{item.emoji}</Text>
            </View>
            <Text style={s.titulo}>{item.titulo}</Text>
            <Text style={s.descricao}>{item.descricao}</Text>
          </View>
        )}
      />
      <SafeAreaView style={s.safeBottom}>
        <View style={s.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[s.dot, i === indiceAtual && s.dotAtivo]} />
          ))}
        </View>
        <TouchableOpacity style={s.nextBtn} onPress={handleProximo}>
          <Text style={s.nextBtnText}>{indiceAtual === SLIDES.length - 1 ? 'Começar' : 'Próximo'}</Text>
          <Ionicons name="arrow-forward" size={18} color={Colors.branco} />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.creme },
  safeTop: { paddingHorizontal: 16, alignItems: 'flex-end' },
  pularBtn: { paddingVertical: 12, paddingHorizontal: 4 },
  pularText: { fontSize: 14, color: Colors.textoSecundario },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, gap: 20 },
  emojiBox: { width: 120, height: 120, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  emoji: { fontSize: 52 },
  titulo: { fontSize: 26, fontWeight: '500', color: Colors.texto, textAlign: 'center', lineHeight: 32 },
  descricao: { fontSize: 15, color: Colors.textoSecundario, textAlign: 'center', lineHeight: 22 },
  safeBottom: { paddingHorizontal: 24, paddingBottom: 8, gap: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.borda },
  dotAtivo: { backgroundColor: Colors.verde, width: 24 },
  nextBtn: { backgroundColor: Colors.verde, borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  nextBtnText: { fontSize: 16, fontWeight: '500', color: Colors.branco },
});
