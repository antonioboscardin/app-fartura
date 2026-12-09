# 🍞 App Fartura

🚧 **EM DESENVOLVIMENTO — NÃO USAR EM PRODUÇÃO** 🚧

Este repositório contém o app móvel **App Fartura** (controle de despensa e compras), construído com [Expo](https://expo.dev) (SDK 58), [React Native](https://reactnative.dev) e [Expo Router](https://docs.expo.dev/router/introduction). Está em fase ativa de desenvolvimento: pode haver bugs, telas incompletas e mudanças frequentes.

## ⚠️ Segurança — leia antes de clonar ou contribuir

- **Nunca envie arquivos de ambiente reais para o GitHub.** `.env`, `.env.local` e `*.env*` estão no `.gitignore` e **não devem ser commitados**.
- Copie `.env.example` → `.env.local` e preencha com as suas próprias chaves do Supabase antes de rodar localmente.
- A chave `EXPO_PUBLIC_SUPABASE_ANON_KEY` é pública por design (prefixo `EXPO_PUBLIC_`), mas **todas as tabelas do Supabase devem ter Row Level Security (RLS)** habilitado.
- A Edge Function `supabase/functions/delete-account` usa `SUPABASE_SERVICE_ROLE_KEY` apenas do lado do servidor — nunca cole essa chave no app do cliente.
- Se suspeitar de vazamento de credenciais, gire as chaves no painel do Supabase imediatamente.
- Veja mais em [SECURITY.md](./SECURITY.md).

## Tecnologias

- Expo SDK 58 · React Native 0.88 (RC) · TypeScript (`strict`)
- Expo Router (rotas baseadas em arquivos em `src/app/`)
- Supabase (auth + banco), Zustand (estado), AsyncStorage
- Reanimated, Gesture Handler, Safe Area Context, Glass Effect

## Como rodar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure as variáveis de ambiente:
   ```bash
   cp .env.example .env.local
   ```
   Edite `.env.local` com a URL e a chave anon do seu projeto Supabase.

3. Inicie o app:
   ```bash
   npx expo start
   ```
   Abra no Expo Go, emulador Android / simulador iOS ou navegador (`npx expo start --web`).

## Scripts

- `npm start` — inicia o servidor de desenvolvimento
- `npx expo lint` — linter do Expo
- `npx tsc --noEmit` — verificação de tipos do TypeScript

## Publicação nas lojas

Este app **ainda não está publicado** na Google Play Store nem na Apple App Store. Pastas `ios/` e `android/` não existem localmente e são geradas na nuvem com [EAS Build](https://docs.expo.dev/eas/index.md) (Continuous Native Generation).

## Licença

Veja o arquivo [LICENSE](./LICENSE).
