export interface Receita {
  id: string;
  nome: string;
  emoji: string;
  categoria: string;
  tags: string[];
  tempo: string;
  porcoes: string;
  dificuldade: string;
  descricao: string;
  ingredientesChave: string[];
  ingredientes: string[];
  modoPreparo: string[];
  cozinha?: string;
  paisEmoji?: string;
  sobre?: string;
}