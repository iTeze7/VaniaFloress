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
];

export const getProductById = (id: number): Product | undefined => {
  return products.find(p => p.id === id);
};
