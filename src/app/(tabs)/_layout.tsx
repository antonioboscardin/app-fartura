import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.verde,
        tabBarInactiveTintColor: Colors.textoSecundario,
        tabBarStyle: { backgroundColor: Colors.branco, borderTopWidth: 0.5, borderTopColor: Colors.bordaNav, paddingBottom: 10, paddingTop: 6, height: 68 },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '500', marginTop: 2 },
        headerShown: false,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Início',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'home' : 'home-outline'} size={size ?? 22} color={String(color ?? Colors.textoSecundario)} /> ) }} />
      <Tabs.Screen name="despensa" options={{ title: 'Despensa',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'archive' : 'archive-outline'} size={size ?? 22} color={String(color ?? Colors.textoSecundario)} /> ) }} />
      <Tabs.Screen name="receitas" options={{ title: 'Receitas',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={size ?? 22} color={String(color ?? Colors.textoSecundario)} /> ) }} />
      <Tabs.Screen name="compras" options={{ title: 'Compras',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'cart' : 'cart-outline'} size={size ?? 22} color={String(color ?? Colors.textoSecundario)} /> ) }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'person' : 'person-outline'} size={size ?? 22} color={String(color ?? Colors.textoSecundario)} /> ) }} />
    </Tabs>
  );
}
