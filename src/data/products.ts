import cestaUrso from '@/assets/products/cesta-urso.jpeg';
import buqueRosasUrso from '@/assets/products/buque-rosas-urso.jpeg';
import buqueRosasPink from '@/assets/products/buque-rosas-pink.jpeg';
import ferreroFlores from '@/assets/products/ferrero-flores.jpeg';
import buqueBranco from '@/assets/products/buque-branco.jpeg';
import buqueColorido from '@/assets/products/buque-colorido.jpeg';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'flores' | 'cestas' | 'presentes';
  // Novos campos
  dimensions: {
    height: string;
    width: string;
    packaging: string;
  };
  colors: string[];
  care: string[];
  validity: string;
}

export const products: Product[] = [
  {
    id: 1,
    name: 'Cesta Amor Completo',
    description: 'Cesta romântica com urso de pelúcia, chocolates variados e laço decorativo vermelho. Perfeita para demonstrar todo o seu carinho em datas especiais.',
    price: 189.90,
    image: cestaUrso,
    category: 'cestas',
    dimensions: {
      height: '35 cm',
      width: '30 cm',
      packaging: 'Cesta de vime com laço'
    },
    colors: ['Vermelho', 'Branco'],
    care: [
      'Mantenha em local fresco e arejado',
      'Chocolates: consumir em até 30 dias',
      'Urso de pelúcia lavável à mão'
    ],
    validity: 'Chocolates válidos por 30 dias'
  },
  {
    id: 2,
    name: 'Buquê Paixão com Urso',
    description: 'Rosas vermelhas naturais com mosquitinho, alstroemérias e urso de pelúcia. Um presente completo que encanta e emociona.',
    price: 159.90,
    image: buqueRosasUrso,
    category: 'flores',
    dimensions: {
      height: '45 cm',
      width: '35 cm',
      packaging: 'Papel kraft com laço de cetim'
    },
    colors: ['Vermelho', 'Rosa', 'Branco'],
    care: [
      'Corte as hastes em diagonal',
      'Troque a água a cada 2 dias',
      'Mantenha longe da luz solar direta',
      'Retire folhas submersas na água'
    ],
    validity: 'Flores frescas duram de 7 a 10 dias'
  },
  {
    id: 3,
    name: 'Buquê Rosas Encantadas',
    description: 'Mix de rosas pink e vermelhas com alstroemérias e acabamento delicado. Ideal para expressar amor e admiração.',
    price: 129.90,
    image: buqueRosasPink,
    category: 'flores',
    dimensions: {
      height: '40 cm',
      width: '30 cm',
      packaging: 'Papel crepom com fita decorativa'
    },
    colors: ['Pink', 'Vermelho', 'Rosa claro'],
    care: [
      'Corte as hastes em diagonal',
      'Troque a água diariamente',
      'Adicione sachê conservante se disponível',
      'Evite correntes de ar e calor'
    ],
    validity: 'Flores frescas duram de 5 a 8 dias'
  },
  {
    id: 4,
    name: 'Ferrero Rocher Floral',
    description: 'Caixa Ferrero Rocher decorada com rosa e flores naturais. Combina elegância, sabor e delicadeza em um só presente.',
    price: 119.90,
    image: ferreroFlores,
    category: 'presentes',
    dimensions: {
      height: '20 cm',
      width: '25 cm',
      packaging: 'Caixa decorada com flores'
    },
    colors: ['Dourado', 'Rosa', 'Vermelho'],
    care: [
      'Mantenha em local fresco (18-22°C)',
      'Evite exposição ao sol',
      'Flores decorativas: borrifar água levemente'
    ],
    validity: 'Chocolates válidos conforme embalagem original'
  },
  {
    id: 5,
    name: 'Buquê Elegância Branca',
    description: 'Rosas brancas com alstroemérias, mosquitinho e acabamento dourado. Transmite pureza, paz e elegância sofisticada.',
    price: 149.90,
    image: buqueBranco,
    category: 'flores',
    dimensions: {
      height: '50 cm',
      width: '35 cm',
      packaging: 'Papel perolado com laço dourado'
    },
    colors: ['Branco', 'Creme', 'Verde folhagem'],
    care: [
      'Corte as hastes em diagonal antes de colocar na água',
      'Use água filtrada ou mineral',
      'Troque a água a cada 2 dias',
      'Mantenha em ambiente climatizado'
    ],
    validity: 'Flores frescas duram de 7 a 12 dias'
  },
  {
    id: 6,
    name: 'Buquê Alegria Colorida',
    description: 'Mix vibrante de gérberas coloridas com alstroemérias e acabamento pastel. Perfeito para alegrar qualquer ambiente.',
    price: 139.90,
    image: buqueColorido,
    category: 'flores',
    dimensions: {
      height: '45 cm',
      width: '40 cm',
      packaging: 'Papel colorido com acabamento artesanal'
    },
    colors: ['Amarelo', 'Laranja', 'Pink', 'Vermelho', 'Rosa'],
    care: [
      'Gérberas preferem água rasa (5cm)',
      'Apoie as hastes para não curvarem',
      'Troque a água diariamente',
      'Evite borrifar água nas pétalas'
    ],
    validity: 'Flores frescas duram de 7 a 10 dias'
  },
  {
    id: 7,
    name: 'Buquê Romântico Premium',
    description: 'Rosas vermelhas selecionadas com gypsophila e folhagens nobres. Um clássico para momentos especiais.',
    price: 199.90,
    image: '/placeholder.svg',
    category: 'flores',
    dimensions: {
      height: '55 cm',
      width: '40 cm',
      packaging: 'Papel premium com fita de cetim'
    },
    colors: ['Vermelho', 'Branco'],
    care: [
      'Corte as hastes em diagonal',
      'Troque a água a cada 2 dias',
      'Mantenha longe do sol direto',
      'Retire folhas submersas'
    ],
    validity: 'Flores frescas duram de 8 a 12 dias'
  },
  {
    id: 8,
    name: 'Cesta Café da Manhã',
    description: 'Cesta completa com pães, geleias, sucos e flores. Ideal para surpreender quem você ama logo cedo.',
    price: 249.90,
    image: '/placeholder.svg',
    category: 'cestas',
    dimensions: {
      height: '40 cm',
      width: '45 cm',
      packaging: 'Cesta de vime com celofane'
    },
    colors: ['Natural', 'Vermelho'],
    care: [
      'Consuma os itens perecíveis em 24h',
      'Mantenha refrigerado',
      'Flores: siga cuidados padrão'
    ],
    validity: 'Itens perecíveis válidos por 24 horas'
  },
  {
    id: 9,
    name: 'Orquídea Phalaenopsis',
    description: 'Orquídea phalaenopsis em vaso decorativo. Elegância e sofisticação para presentear ou decorar.',
    price: 179.90,
    image: '/placeholder.svg',
    category: 'flores',
    dimensions: {
      height: '60 cm',
      width: '25 cm',
      packaging: 'Vaso cerâmico decorativo'
    },
    colors: ['Branco', 'Rosa', 'Lilás'],
    care: [
      'Regue uma vez por semana',
      'Luz indireta brilhante',
      'Evite sol direto',
      'Não deixe água acumulada no prato'
    ],
    validity: 'Planta permanente com floração de 2-3 meses'
  },
  {
    id: 10,
    name: 'Box de Rosas Preservadas',
    description: 'Rosas eternizadas em caixa luxuosa. Duram anos mantendo a beleza natural.',
    price: 289.90,
    image: '/placeholder.svg',
    category: 'presentes',
    dimensions: {
      height: '15 cm',
      width: '20 cm',
      packaging: 'Caixa aveludada premium'
    },
    colors: ['Vermelho', 'Rosa', 'Champagne'],
    care: [
      'Não molhar',
      'Evitar luz solar direta',
      'Manter em local seco',
      'Não tocar nas pétalas'
    ],
    validity: 'Rosas preservadas duram de 1 a 3 anos'
  },
  {
    id: 11,
    name: 'Buquê Girassóis',
    description: 'Girassóis vibrantes com folhagens tropicais. Transmite alegria, energia e otimismo.',
    price: 119.90,
    image: '/placeholder.svg',
    category: 'flores',
    dimensions: {
      height: '50 cm',
      width: '35 cm',
      packaging: 'Papel kraft rústico'
    },
    colors: ['Amarelo', 'Verde'],
    care: [
      'Girassóis bebem muita água',
      'Troque a água diariamente',
      'Corte as hastes a cada 2 dias',
      'Mantenha em local iluminado'
    ],
    validity: 'Flores frescas duram de 5 a 8 dias'
  },
  {
    id: 12,
    name: 'Cesta Gourmet',
    description: 'Cesta com vinhos, queijos, chocolates finos e flores. Perfeita para celebrações especiais.',
    price: 329.90,
    image: '/placeholder.svg',
    category: 'cestas',
    dimensions: {
      height: '45 cm',
      width: '50 cm',
      packaging: 'Cesta grande com laço'
    },
    colors: ['Dourado', 'Vermelho', 'Verde'],
    care: [
      'Vinho: armazenar deitado',
      'Queijos: manter refrigerado',
      'Chocolates: local fresco'
    ],
    validity: 'Verificar validade individual dos produtos'
  },
  {
    id: 13,
    name: 'Arranjo de Mesa',
    description: 'Arranjo baixo com flores mistas para centro de mesa. Ideal para eventos e decoração.',
    price: 149.90,
    image: '/placeholder.svg',
    category: 'flores',
    dimensions: {
      height: '20 cm',
      width: '30 cm',
      packaging: 'Vaso de vidro com espuma floral'
    },
    colors: ['Variadas', 'Tons pastéis'],
    care: [
      'Mantenha a espuma úmida',
      'Borrife água nas folhagens',
      'Evite correntes de ar',
      'Local fresco e arejado'
    ],
    validity: 'Flores frescas duram de 5 a 7 dias'
  },
  {
    id: 14,
    name: 'Buquê Lírios Brancos',
    description: 'Lírios orientais brancos com folhagens nobres. Símbolo de pureza e elegância.',
    price: 169.90,
    image: '/placeholder.svg',
    category: 'flores',
    dimensions: {
      height: '60 cm',
      width: '35 cm',
      packaging: 'Papel perolado com fita'
    },
    colors: ['Branco', 'Verde folhagem'],
    care: [
      'Remova os estames para não manchar',
      'Troque a água a cada 2 dias',
      'Corte hastes em diagonal',
      'Ambiente fresco e ventilado'
    ],
    validity: 'Flores frescas duram de 7 a 10 dias'
  },
  {
    id: 15,
    name: 'Kit Spa Relaxante',
    description: 'Kit com sais de banho, velas aromáticas, óleo essencial e mini buquê. Momento de autocuidado.',
    price: 189.90,
    image: '/placeholder.svg',
    category: 'presentes',
    dimensions: {
      height: '25 cm',
      width: '35 cm',
      packaging: 'Caixa decorativa'
    },
    colors: ['Lavanda', 'Rosa', 'Branco'],
    care: [
      'Velas: usar em superfície plana',
      'Sais: manter fechado',
      'Flores: cuidados padrão'
    ],
    validity: 'Produtos de spa válidos por 12 meses'
  },
  {
    id: 16,
    name: 'Cesta Romântica',
    description: 'Cesta com champagne, morangos, chocolates e rosas. O presente perfeito para o Dia dos Namorados.',
    price: 279.90,
    image: '/placeholder.svg',
    category: 'cestas',
    dimensions: {
      height: '35 cm',
      width: '40 cm',
      packaging: 'Cesta com celofane e laço'
    },
    colors: ['Vermelho', 'Rosa', 'Dourado'],
    care: [
      'Champagne: servir gelado',
      'Morangos: consumir em 24h',
      'Chocolates: local fresco'
    ],
    validity: 'Itens perecíveis: consumir em 24 horas'
  },
  {
    id: 17,
    name: 'Buquê Tulipas Holandesas',
    description: 'Tulipas importadas em cores vibrantes. Elegância europeia em suas mãos.',
    price: 219.90,
    image: '/placeholder.svg',
    category: 'flores',
    dimensions: {
      height: '45 cm',
      width: '30 cm',
      packaging: 'Papel importado com acabamento fino'
    },
    colors: ['Rosa', 'Vermelho', 'Amarelo', 'Laranja'],
    care: [
      'Tulipas continuam crescendo no vaso',
      'Use água fria',
      'Troque água diariamente',
      'Evite calor excessivo'
    ],
    validity: 'Flores frescas duram de 5 a 7 dias'
  },
];

export const getProductById = (id: number): Product | undefined => {
  return products.find(p => p.id === id);
};
