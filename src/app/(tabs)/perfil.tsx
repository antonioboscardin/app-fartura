import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Switch, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { todasReceitas } from '@/data/indexReceitas';
import { useDespensaStore } from '@/store/despensaStore';
import { useComprasStore } from '@/store/comprasStore';
import { useAuthStore } from '@/store/authStore';
import { usePremiumStore } from '@/store/premiumStore';
type Tela = 'perfil' | 'login' | 'cadastro';
export default function PerfilScreen() {
  const { itens: itensDespensa } = useDespensaStore();
  const { itens: itensCompras } = useComprasStore();
  const { user, carregando, entrarComEmail, criarConta, sair } = useAuthStore();
  const isPremium = usePremiumStore(s => s.isPremium);
  const [tela, setTela] = useState<Tela>('perfil');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [processando, setProcessando] = useState(false);
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [notificacoes, setNotificacoes] = useState(false);
  const handleEntrar = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha o e-mail e a senha.');
      return;
    }
    setProcessando(true);
    const erro = await entrarComEmail(email.trim(), senha);
    setProcessando(false);
    if (erro) Alert.alert('Erro ao entrar', erro);
    else { setTela('perfil'); setEmail(''); setSenha(''); }
  };
  const handleCadastro = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha o e-mail e a senha.');
      return;
    }
    const senhaValida = /^(?=.*[0-9]).{8,}$/.test(senha);
    if (!senhaValida) {
      Alert.alert('Senha fraca', 'Mínimo 8 caracteres e pelo menos 1 número.');
      return;
    }
    setProcessando(true);
    const erro = await criarConta(email.trim(), senha);
    setProcessando(false);
    if (erro) Alert.alert('Erro ao criar conta', erro);
    else {
      Alert.alert('Conta criada!', 'Verifique seu e-mail para confirmar a conta.', [
        { text: 'OK', onPress: () => setTela('perfil') },
      ]);
      setEmail(''); setSenha('');
    }
  };
  const handleSair = () => {
    Alert.alert('Sair da conta', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: sair },
    ]);
  };
  const handleLimparDados = async () => {
    const AsyncStorageModule = (await import('@react-native-async-storage/async-storage')).default;
    await AsyncStorageModule.multiRemove(['@fartura:despensa', '@fartura:compras']);
    useDespensaStore.setState({ itens: [], carregado: false });
    useComprasStore.setState({ itens: [], carregado: false });
  };
  const handleExcluirConta = () => {
    if (!user) return;
    Alert.alert(
      'Excluir conta',
      'Todos os seus dados serão excluídos permanentemente. Essa ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir minha conta',
          style: 'destructive',
          onPress: async () => {
            try {
              const AsyncStorageModule = (await import('@react-native-async-storage/async-storage')).default;
              await AsyncStorageModule.multiRemove(['@fartura:despensa', '@fartura:compras', '@fartura:onboarding_done']);
              await supabase.from('despensa_itens').delete().eq('user_id', user.id);
              await supabase.from('compras_itens').delete().eq('user_id', user.id);
              const { error } = await supabase.functions.invoke('delete-account');
              if (error) throw error;
              await sair();
              useDespensaStore.setState({ itens: [], carregado: false });
              useComprasStore.setState({ itens: [], carregado: false });
            } catch {
              Alert.alert('Erro', 'Não foi possível excluir a conta. Tente novamente.');
            }
          },
        },
      ]
    );
  };
  if (carregando) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.loadingBox}>
          <ActivityIndicator color={Colors.verde} size="large" />
        </View>
      </SafeAreaView>
    );
  }
  if (tela === 'login' || tela === 'cadastro') {
    const isLogin = tela === 'login';
    return (
      <SafeAreaView style={s.container}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={s.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={s.backBtn} onPress={() => setTela('perfil')}>
              <Ionicons name="arrow-back" size={22} color={Colors.texto} />
            </TouchableOpacity>
            <View style={s.authHeader}>
              <View style={s.authLogoMark}><Text style={{ fontSize: 24 }}>🌿</Text></View>
              <Text style={s.authTitle}>{isLogin ? 'Entrar no Fartura' : 'Criar conta'}</Text>
              <Text style={s.authSub}>
                {isLogin ? 'Acesse sua conta para sincronizar seus dados' : 'Crie uma conta grátis e nunca perca seus dados'}
              </Text>
            </View>
            <Text style={s.inputLabel}>E-mail</Text>
            <TextInput
              style={s.input}
              placeholder="seu@email.com"
              placeholderTextColor={Colors.textoSecundario}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={80}
            />
            <Text style={s.inputLabel}>Senha</Text>
            <TextInput
              style={s.input}
              placeholder={isLogin ? 'Sua senha' : 'Mínimo 6 caracteres'}
              placeholderTextColor={Colors.textoSecundario}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              maxLength={72}
            />
            {!isLogin && (
              <TouchableOpacity
                style={s.termosRow}
                onPress={() => setAceitouTermos(v => !v)}
                activeOpacity={0.7}
              >
                <View style={[s.checkbox, aceitouTermos && s.checkboxAtivo]}>
                  {aceitouTermos && <Ionicons name="checkmark" size={12} color={Colors.branco} />}
                </View>
                <Text style={s.termosText}>
                  Li e aceito a{' '}
                  <Text
                    style={s.termosLink}
                    onPress={() => router.push('/privacidade')}
                  >
                    Política de Privacidade
                  </Text>
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[s.authBtn, (processando || (!aceitouTermos && tela === 'cadastro')) && { opacity: 0.4 }]}
              onPress={isLogin ? handleEntrar : handleCadastro}
              disabled={processando || (!aceitouTermos && tela === 'cadastro')}>
              {processando
                ? <ActivityIndicator color={Colors.branco} />
                : <Text style={s.authBtnText}>{isLogin ? 'Entrar' : 'Criar conta grátis'}</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={s.switchAuthBtn}
              onPress={() => { setTela(isLogin ? 'cadastro' : 'login'); setEmail(''); setSenha(''); setAceitouTermos(false); }}>
              <Text style={s.switchAuthText}>
                {isLogin ? 'Não tem conta? ' : 'Já tem conta? '}
                <Text style={{ color: Colors.verde, fontWeight: '500' }}>
                  {isLogin ? 'Criar agora' : 'Entrar'}
                </Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={s.header}>
          <Text style={s.title}>Meu Perfil</Text>
        </View>
        <View style={s.profileCard}>
          <View style={s.avatarLarge}>
            <Text style={{ fontSize: 28 }}>{user ? '👤' : '🌿'}</Text>
          </View>
          <Text style={s.userName}>{user ? user.email?.split('@')[0] : 'Minha Cozinha'}</Text>
          {user ? (
            <>
              <Text style={s.userEmail}>{user.email}</Text>
              <Text style={[s.userSub, { color: Colors.verde }]}>☁️ Dados sincronizados na nuvem</Text>
            </>
          ) : (
            <Text style={s.userSub}>Conta local — dados só neste celular</Text>
          )}
          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statNum}>{itensDespensa.length}</Text>
              <Text style={s.statLabel}>na despensa</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statItem}>
              <Text style={s.statNum}>{itensCompras.filter((i) => i.comprado).length}</Text>
              <Text style={s.statLabel}>compras feitas</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statItem}>
              <Text style={s.statNum}>{todasReceitas.length}</Text>
              <Text style={s.statLabel}>receitas</Text>
            </View>
          </View>
        </View>
        {!user ? (
          <View style={s.authCTARow}>
            <TouchableOpacity style={s.ctaBtn} onPress={() => setTela('cadastro')} activeOpacity={0.85}>
              <Ionicons name="person-add-outline" size={18} color={Colors.branco} />
              <Text style={s.ctaBtnText}>Criar conta grátis</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.ctaBtnOutline} onPress={() => setTela('login')} activeOpacity={0.85}>
              <Text style={s.ctaBtnOutlineText}>Entrar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={s.sairCard} onPress={handleSair} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={s.sairText}>Sair da conta</Text>
          </TouchableOpacity>
        )}
        <Text style={s.groupLabel}>Configurações</Text>
        <View style={s.menuGroup}>
          <View style={s.menuItem}>
            <View style={[s.menuIcon, { backgroundColor: Colors.verdeLight }]}>
              <Ionicons name="notifications-outline" size={18} color={Colors.verde} />
            </View>
            <Text style={s.menuLabel}>Notificações</Text>
            <Switch
              value={notificacoes}
              onValueChange={setNotificacoes}
              trackColor={{ false: Colors.borda, true: Colors.verde }}
              thumbColor={Colors.branco}
            />
          </View>
          <View style={s.separator} />
          <View style={s.menuItem}>
            <View style={[s.menuIcon, { backgroundColor: Colors.verdeLight }]}>
              <Ionicons name="language-outline" size={18} color={Colors.verde} />
            </View>
            <Text style={s.menuLabel}>Idioma</Text>
            <Text style={s.menuValue}>Português (BR)</Text>
          </View>
        </View>
        <Text style={s.groupLabel}>Sobre</Text>
        <View style={s.menuGroup}>
          <View style={s.menuItem}>
            <View style={[s.menuIcon, { backgroundColor: Colors.verdeLight }]}>
              <Ionicons name="information-circle-outline" size={18} color={Colors.verde} />
            </View>
            <Text style={s.menuLabel}>Versão do app</Text>
            <Text style={s.menuValue}>1.0.0</Text>
          </View>
          <View style={s.separator} />
          <TouchableOpacity style={s.menuItem} onPress={() => Alert.alert('Obrigado!', 'Em breve disponível na loja.')}>
            <View style={[s.menuIcon, { backgroundColor: Colors.verdeLight }]}>
              <Ionicons name="star-outline" size={18} color={Colors.verde} />
            </View>
            <Text style={s.menuLabel}>Avaliar o Fartura</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
          </TouchableOpacity>
          <View style={s.separator} />
          <TouchableOpacity style={s.menuItem} onPress={() => router.push('/premium')} activeOpacity={0.8}>
            <View style={[s.menuIcon, { backgroundColor: '#FEF9C3' }]}>
              <Ionicons name="star" size={18} color="#CA8A04" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.menuLabel}>Fartura Premium</Text>
              {isPremium && <Text style={{ fontSize: 10, color: Colors.verde }}>✓ Ativo</Text>}
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
          </TouchableOpacity>
          <View style={s.separator} />
          <TouchableOpacity style={s.menuItem} onPress={() => router.push('/privacidade')}>
            <View style={[s.menuIcon, { backgroundColor: Colors.verdeLight }]}>
              <Ionicons name="shield-checkmark-outline" size={18} color={Colors.verde} />
            </View>
            <Text style={s.menuLabel}>Política de Privacidade</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
          </TouchableOpacity>
        </View>
        <Text style={s.groupLabel}>Avançado</Text>
        <View style={s.menuGroup}>
          <TouchableOpacity style={s.menuItem} onPress={() => {
            Alert.alert(
              '⚠️ Atenção',
              'Você está prestes a apagar TODOS os dados do app permanentemente. Isso inclui sua despensa e lista de compras. Não há como desfazer.',
              [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Sim, quero apagar tudo',
                  style: 'destructive',
                  onPress: () => {
                    Alert.alert(
                      'Tem certeza?',
                      'Esta é sua última chance. Todos os dados serão perdidos para sempre.',
                      [
                        { text: 'Cancelar', style: 'cancel' },
                        { text: 'Apagar tudo', style: 'destructive', onPress: handleLimparDados },
                      ]
                    );
                  },
                },
              ]
            );
          }}>
            <View style={[s.menuIcon, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="warning-outline" size={18} color="#9CA3AF" />
            </View>
            <Text style={[s.menuLabel, { color: '#9CA3AF', fontSize: 13 }]}>Redefinir app</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.borda} />
          </TouchableOpacity>
          {user && (
            <>
              <View style={s.separator} />
              <TouchableOpacity style={s.menuItem} onPress={handleExcluirConta}>
                <View style={[s.menuIcon, { backgroundColor: Colors.creme }]}>
                  <Ionicons name="person-remove-outline" size={16} color="#9CA3AF" />
                </View>
                <Text style={[s.menuLabel, { color: '#9CA3AF', fontSize: 12 }]}>Excluir minha conta</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
        <Text style={s.footer}>Fartura • Feito com 💚 no Brasil</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.creme },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: '500', color: Colors.texto },
  profileCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.branco, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borda, padding: 20, alignItems: 'center' },
  avatarLarge: { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.verdeLight, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  userName: { fontSize: 17, fontWeight: '500', color: Colors.texto, marginBottom: 2 },
  userEmail: { fontSize: 12, color: Colors.textoSecundario, marginBottom: 4 },
  userSub: { fontSize: 12, color: Colors.textoSecundario, marginBottom: 16, textAlign: 'center' },
  statsRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '500', color: Colors.verde },
  statLabel: { fontSize: 10, color: Colors.textoSecundario, marginTop: 2 },
  statDivider: { width: 1, height: 28, backgroundColor: Colors.borda },
  authCTARow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 20 },
  ctaBtn: { flex: 2, backgroundColor: Colors.verde, borderRadius: 12, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  ctaBtnText: { fontSize: 14, fontWeight: '500', color: Colors.branco },
  ctaBtnOutline: { flex: 1, borderRadius: 12, paddingVertical: 13, alignItems: 'center', borderWidth: 1, borderColor: Colors.verde },
  ctaBtnOutlineText: { fontSize: 14, fontWeight: '500', color: Colors.verde },
  sairCard: { marginHorizontal: 16, marginBottom: 20, backgroundColor: '#FEE2E2', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  sairText: { fontSize: 14, fontWeight: '500', color: '#EF4444' },
  groupLabel: { fontSize: 12, fontWeight: '500', color: Colors.textoSecundario, paddingHorizontal: 16, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuGroup: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.branco, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.borda, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { flex: 1, fontSize: 14, color: Colors.texto },
  menuValue: { fontSize: 13, color: Colors.textoSecundario },
  separator: { height: 0.5, backgroundColor: Colors.borda, marginLeft: 58 },
  footer: { textAlign: 'center', fontSize: 12, color: Colors.textoSecundario, marginTop: 8 },
  authScroll: { flexGrow: 1, padding: 20, paddingTop: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center', marginBottom: 24 },
  authHeader: { alignItems: 'center', marginBottom: 32 },
  authLogoMark: { width: 56, height: 56, backgroundColor: Colors.verdeLight, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  authTitle: { fontSize: 22, fontWeight: '500', color: Colors.texto, marginBottom: 6 },
  authSub: { fontSize: 13, color: Colors.textoSecundario, textAlign: 'center', lineHeight: 18 },
  inputLabel: { fontSize: 13, fontWeight: '500', color: Colors.texto, marginBottom: 6 },
  input: { backgroundColor: Colors.branco, borderRadius: 10, borderWidth: 0.5, borderColor: Colors.borda, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: Colors.texto, marginBottom: 14 },
  termosRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20, marginTop: 4 },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 1.5, borderColor: Colors.borda, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  checkboxAtivo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  termosText: { flex: 1, fontSize: 12, color: Colors.textoSecundario, lineHeight: 18 },
  termosLink: { color: Colors.verde, textDecorationLine: 'underline' },
  authBtn: { backgroundColor: Colors.verde, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 6, marginBottom: 16 },
  authBtnText: { fontSize: 16, fontWeight: '500', color: Colors.branco },
  switchAuthBtn: { alignItems: 'center', paddingVertical: 8 },
  switchAuthText: { fontSize: 14, color: Colors.textoSecundario },
});


