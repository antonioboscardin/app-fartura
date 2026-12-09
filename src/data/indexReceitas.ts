import { Receita } from './tipos';
import { RECEITAS } from './receitas';
import { RECEITAS_JAPONESAS } from './receitasJaponesas';
import { RECEITAS_FRANGO } from './receitasFrango';
import { RECEITAS_MASSAS } from './receitasMassas';
import { RECEITAS_FRUTOS_MAR } from './receitasFrutosMar';
import { RECEITAS_SOBREMESAS } from './receitasSobremesas';
import { RECEITAS_VEGETARIANO } from './receitasVegetariano';
import { TEMPEROS_CASEIROS } from './temperosCaseiros';

export { RECEITAS };
export type { Receita } from './tipos';

export const todasReceitas: Receita[] = [
  ...RECEITAS,
  ...RECEITAS_JAPONESAS,
  ...RECEITAS_FRANGO,
  ...RECEITAS_MASSAS,
  ...RECEITAS_FRUTOS_MAR,
  ...RECEITAS_SOBREMESAS,
  ...RECEITAS_VEGETARIANO,
  ...TEMPEROS_CASEIROS,
];

export function cozinhasDisponiveis(): { nome: string; emoji: string }[] {
  const cozinhasSet = new Set<string>();
  todasReceitas.forEach((r) => {
    if (r.cozinha) cozinhasSet.add(r.cozinha);
  });
  return Array.from(cozinhasSet).map((nome) => ({ nome, emoji: emojiPorCozinha(nome) }));
}

function emojiPorCozinha(nome: string): string {
  const map: Record<string, string> = {
    Japonesa: '🇯🇵',
    Indiana: '🇮🇳',
    Italiana: '🇮🇹',
    Tailandesa: '🇹🇭',
    Americana: '🇺🇸',
    Brasileira: '🇧🇷',
    Internacional: '🌍',
    'Tempero Caseiro': '🌶️',
  };
  return map[nome] ?? '🌍';
}