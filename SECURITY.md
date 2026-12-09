# Política de Segurança

## Versões suportadas

| Versão | Suportada |
|--------|-----------|
| `master` (desenvolvimento) | ✅ |

## Reportando uma vulnerabilidade

Se você encontrar um problema de segurança (chaves expostas, dados vazados, falha de autenticação, etc.), **não abra uma issue pública**. Entre em contato diretamente com o mantenedor do repositório `antonioboscardin` no GitHub.

## Boas práticas neste repositório

- Arquivos `.env*` nunca são commitados — veja `.gitignore`.
- As chaves do Supabase no cliente usam o prefixo `EXPO_PUBLIC_` (anon key apenas, pública por design).
- A `SUPABASE_SERVICE_ROLE_KEY` fica apenas nas Edge Functions (servidor) — nunca no app do cliente.
- Habilite **Row Level Security (RLS)** em todas as tabelas do Supabase antes de usar o app com dados reais.

## Aviso importante

Este app está **em desenvolvimento** e não deve ser usado com dados sensíveis de produção.