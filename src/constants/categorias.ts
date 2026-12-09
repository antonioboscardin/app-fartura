export const CATEGORIAS = [
  { nome: 'Carnes', emoji: '🥩' },
  { nome: 'Laticínios', emoji: '🥛' },
  { nome: 'Ovos', emoji: '🥚' },
  { nome: 'Verduras', emoji: '🥦' },
  { nome: 'Frutas', emoji: '🍎' },
  { nome: 'Grãos', emoji: '🍚' },
  { nome: 'Bebidas', emoji: '🧃' },
  { nome: 'Limpeza', emoji: '🧼' },
  { nome: 'Higiene', emoji: '🧴' },
  { nome: 'Outros', emoji: '📦' },
];

export const CATEGORIAS_ALIMENTO = [
  'Carnes', 'Laticínios', 'Ovos', 'Verduras', 'Frutas', 'Grãos', 'Bebidas', 'Outros'
];

export const SINONIMOS_CATEGORIA: Record<string, string[]> = {
  'Carnes': ['carne', 'bife', 'frango', 'peixe', 'carne moída', 'linguiça'],
  'Laticínios': ['leite', 'queijo', 'manteiga', 'iogurte', 'creme de leite'],
  'Ovos': ['ovo', 'ovos'],
  'Grãos': ['arroz', 'feijão', 'macarrão', 'farinha', 'aveia'],
  'Verduras': ['legumes', 'vegetal', 'tomate', 'cebola', 'alho', 'cenoura'],
  'Frutas': ['fruta', 'banana', 'laranja', 'limão', 'maçã'],
  'Bebidas': ['suco', 'água', 'refrigerante'],
  'Outros': [],
};