import { todasReceitas, Receita } from '@/data/indexReceitas';
export interface ReceitaComMatch {
  receita: Receita;
  qtdMatch: number;
  totalChave: number;
  faltando: string[];
}
export function buscarPorIngredientes(ingredientesUsuario: string[], limite: number = 8): ReceitaComMatch[] {
  if (ingredientesUsuario.length === 0) return [];
  const userLower = ingredientesUsuario.map((i) => i.toLowerCase().trim());
  return todasReceitas
    .map((receita) => {
      const chaves = receita.ingredientesChave.map((c) => c.toLowerCase().trim());
      const matching = chaves.filter((chave) =>
        userLower.some((u) => u.includes(chave) || chave.includes(u))
      );
      const faltando = receita.ingredientesChave.filter(
        (chave) => !userLower.some((u) => u.includes(chave.toLowerCase()) || chave.toLowerCase().includes(u))
      );
      return { receita, qtdMatch: matching.length, totalChave: chaves.length, faltando };
    })
    .filter((r) => r.qtdMatch >= 1)
    .sort((a, b) => {
      const ratioA = a.qtdMatch / a.totalChave;
      const ratioB = b.qtdMatch / b.totalChave;
      if (ratioB !== ratioA) return ratioB - ratioA;
      return a.faltando.length - b.faltando.length;
    })
    .slice(0, limite);
}
