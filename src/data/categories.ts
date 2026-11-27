export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export const mainCategories: Category[] = [
  { id: 'buques', name: 'Buquês', emoji: '💐' },
  { id: 'cestas', name: 'Cestas', emoji: '🎁' },
  { id: 'arranjos', name: 'Arranjos', emoji: '🌸' },
  { id: 'datas-comemorativas', name: 'Datas Comemorativas', emoji: '🎉' },
  { id: 'promocoes', name: 'Black Friday', emoji: '🖤' },
];

// Mapear para a categoria do products.ts
export const categoryMapping: Record<string, string> = {
  buques: 'flores',
  cestas: 'cestas',
  arranjos: 'arranjos',
  'datas-comemorativas': 'datas-comemorativas',
  promocoes: 'promocoes',
};
