import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';

export default function PrivacidadeScreen() {
  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.texto} />
        </TouchableOpacity>
        <Text style={s.title}>Política de Privacidade</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Text style={s.updated}>Última atualização: outubro de 2026</Text>

        <Text style={s.section}>1. Quem somos</Text>
        <Text style={s.body}>O Fartura é um aplicativo de organização doméstica desenvolvido para ajudar você a gerenciar sua despensa, lista de compras e descobrir receitas. Somos responsáveis pelo tratamento dos seus dados pessoais.</Text>

        <Text style={s.section}>2. Dados que coletamos</Text>
        <Text style={s.body}>Coletamos apenas os dados necessários para o funcionamento do app:{'\n\n'}• Endereço de e-mail (apenas se você criar uma conta){'\n'}• Itens que você cadastra na despensa e lista de compras{'\n\n'}Não coletamos dados de localização, contatos, câmera ou qualquer outra informação do seu dispositivo.</Text>

        <Text style={s.section}>3. Como usamos seus dados</Text>
        <Text style={s.body}>Seus dados são usados exclusivamente para:{'\n\n'}• Criar e manter sua conta no app{'\n'}• Sincronizar sua despensa e lista de compras entre dispositivos{'\n'}• Melhorar a experiência de uso do Fartura{'\n\n'}Não vendemos, compartilhamos ou repassamos seus dados a terceiros.</Text>

        <Text style={s.section}>4. Armazenamento e segurança</Text>
        <Text style={s.body}>Seus dados são armazenados de forma segura com criptografia em repouso e em trânsito. Usuários sem conta têm os dados armazenados apenas no próprio dispositivo. Usuários com conta têm os dados protegidos em servidores com autenticação de acesso por usuário.</Text>

        <Text style={s.section}>5. Seus direitos (LGPD)</Text>
        <Text style={s.body}>Conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você tem direito a:{'\n\n'}• Confirmar se tratamos seus dados{'\n'}• Acessar seus dados{'\n'}• Corrigir dados incompletos ou desatualizados{'\n'}• Excluir seus dados (disponível nas configurações do app){'\n'}• Revogar seu consentimento a qualquer momento</Text>

        <Text style={s.section}>6. Retenção de dados</Text>
        <Text style={s.body}>Mantemos seus dados enquanto sua conta estiver ativa. Ao excluir sua conta, todos os seus dados são permanentemente removidos dos nossos servidores em até 30 dias.</Text>

        <Text style={s.section}>7. Contato</Text>
        <Text style={s.body}>Para exercer seus direitos ou esclarecer dúvidas sobre privacidade, entre em contato pelo e-mail disponível na página do app na loja.</Text>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.creme },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.borda, backgroundColor: Colors.branco },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '500', color: Colors.texto },
  content: { padding: 20 },
  updated: { fontSize: 12, color: Colors.textoSecundario, marginBottom: 20 },
  section: { fontSize: 14, fontWeight: '500', color: Colors.texto, marginTop: 20, marginBottom: 6 },
  body: { fontSize: 13, color: Colors.textoSecundario, lineHeight: 20 },
});