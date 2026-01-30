export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export const mainCategories: Category[] = [
  { id: 'buques', name: 'Buquês', emoji: '💐' },
  { id: 'cestas', name: 'Cestas', emoji: '🎁' },
  { id: 'presentes', name: 'Presentes', emoji: '🎀' },
];

// Tipos de flores - você pode adicionar mais depois
export const flowerTypes: Category[] = [
  { id: 'rosas', name: 'Rosas', emoji: '🌹' },
  { id: 'lirios', name: 'Lírios', emoji: '🌷' },
  { id: 'gerberas', name: 'Gérberas', emoji: '🌻' },
  { id: 'orquideas', name: 'Orquídeas', emoji: '🌸' },
];

// Mapear para a categoria do products.ts
export const categoryMapping: Record<string, string> = {
  buques: 'flores',
  cestas: 'cestas',
  presentes: 'presentes',
};
