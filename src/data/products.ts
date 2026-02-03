import buqueRaioLuz from '@/assets/products/buque-raio-luz.jpeg';
import ramalheteJornal from '@/assets/products/ramalhete-jornal.jpeg';
import ramalheteGirassol from '@/assets/products/ramalhete-girassol.jpeg';
import ramalheteKraftPink from '@/assets/products/ramalhete-kraft-pink.jpeg';
import ramalheteRosasGirassol from '@/assets/products/ramalhete-rosas-girassol.jpeg';
import buqueFerrero from '@/assets/products/buque-ferrero.jpeg';
import buque12Rosas from '@/assets/products/buque-12-rosas.jpeg';
import botaoGourmet from '@/assets/products/botao-gourmet.jpeg';
import girassolGourmet from '@/assets/products/girassol-gourmet.jpeg';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'flores' | 'cestas' | 'presentes';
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
    name: 'Buquê Raio de Luz',
    description: 'Buquê composto por três girassóis, mix de folhagens, embalagem e laço. Transmite alegria, energia e otimismo.',
    price: 125.00,
    image: buqueRaioLuz,
    category: 'flores',
    dimensions: {
      height: '45 cm',
      width: '35 cm',
      packaging: 'Embalagem com laço'
    },
    colors: ['Amarelo', 'Verde'],
    care: [
      'Girassóis bebem muita água',
      'Troque a água diariamente',
      'Corte as hastes em diagonal',
      'Mantenha em local iluminado'
    ],
    validity: 'Flores frescas duram de 5 a 8 dias'
  },
  {
    id: 2,
    name: 'Ramalhete Jornal',
    description: 'Ramalhete composto por três rosas vermelhas, mix de folhagens, embalagem estilo jornal e laço. Um presente romântico e sofisticado.',
    price: 75.00,
    image: ramalheteJornal,
    category: 'flores',
    dimensions: {
      height: '40 cm',
      width: '25 cm',
      packaging: 'Papel jornal com laço preto'
    },
    colors: ['Vermelho', 'Branco', 'Verde'],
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
    name: 'Ramalhete Girassol',
    description: 'Ramalhete composto por três girassóis, mix de folhagens, embalagem kraft e laço de ráfia. Perfeito para alegrar qualquer momento.',
    price: 98.00,
    image: ramalheteGirassol,
    category: 'flores',
    dimensions: {
      height: '45 cm',
      width: '30 cm',
      packaging: 'Papel kraft com laço de ráfia'
    },
    colors: ['Amarelo', 'Verde', 'Natural'],
    care: [
      'Girassóis bebem muita água',
      'Troque a água diariamente',
      'Corte as hastes a cada 2 dias',
      'Mantenha em local iluminado'
    ],
    validity: 'Flores frescas duram de 5 a 8 dias'
  },
  {
    id: 4,
    name: 'Ramalhete Kraft Pink',
    description: 'Ramalhete composto por três rosas pink, mix de folhagens, embalagem kraft e laço dourado. Elegante e delicado.',
    price: 75.00,
    image: ramalheteKraftPink,
    category: 'flores',
    dimensions: {
      height: '40 cm',
      width: '28 cm',
      packaging: 'Papel kraft com laço dourado'
    },
    colors: ['Pink', 'Rosa', 'Verde', 'Lilás'],
    care: [
      'Corte as hastes em diagonal',
      'Troque a água a cada 2 dias',
      'Mantenha longe da luz solar direta',
      'Adicione sachê conservante se disponível'
    ],
    validity: 'Flores frescas duram de 7 a 10 dias'
  },
  {
    id: 5,
    name: 'Ramalhete Rosas e Girassol',
    description: 'Ramalhete composto por três rosas vermelhas, uma unidade de girassol, mix de folhagens, embalagem e laço. Combinação perfeita de amor e alegria.',
    price: 82.00,
    image: ramalheteRosasGirassol,
    category: 'flores',
    dimensions: {
      height: '45 cm',
      width: '30 cm',
      packaging: 'Embalagem vermelha com laço dourado'
    },
    colors: ['Vermelho', 'Amarelo', 'Verde'],
    care: [
      'Corte as hastes em diagonal',
      'Troque a água diariamente',
      'Mantenha longe da luz solar direta',
      'Girassóis bebem mais água que rosas'
    ],
    validity: 'Flores frescas duram de 5 a 8 dias'
  },
  {
    id: 6,
    name: 'Buquê Ferrero Rocher',
    description: 'Buquê composto por 7 rosas vermelhas, mix de folhagens, caixa de Ferrero Rocher (8 unidades), embalagem e laço. Combina flores e chocolate.',
    price: 198.00,
    image: buqueFerrero,
    category: 'presentes',
    dimensions: {
      height: '50 cm',
      width: '40 cm',
      packaging: 'Embalagem celofane com laço de ráfia'
    },
    colors: ['Vermelho', 'Branco', 'Dourado'],
    care: [
      'Corte as hastes em diagonal',
      'Troque a água a cada 2 dias',
      'Chocolates: manter em local fresco',
      'Mantenha longe da luz solar direta'
    ],
    validity: 'Flores: 7-10 dias | Chocolates: conforme embalagem'
  },
  {
    id: 7,
    name: 'Buquê 12 Rosas',
    description: 'Buquê composto por 12 rosas vermelhas, mix de folhagens, embalagem e laço. O clássico presente para demonstrar amor.',
    price: 198.00,
    image: buque12Rosas,
    category: 'flores',
    dimensions: {
      height: '50 cm',
      width: '40 cm',
      packaging: 'Papel vermelho com laço'
    },
    colors: ['Vermelho', 'Branco', 'Verde'],
    care: [
      'Corte as hastes em diagonal',
      'Troque a água a cada 2 dias',
      'Mantenha longe da luz solar direta',
      'Retire folhas submersas na água'
    ],
    validity: 'Flores frescas duram de 7 a 12 dias'
  },
  {
    id: 8,
    name: 'Botão Gourmet',
    description: 'Composto por um botão de rosa vermelha, gipsofila, embalagem e laço. Um presente delicado e especial.',
    price: 75.00,
    image: botaoGourmet,
    category: 'presentes',
    dimensions: {
      height: '30 cm',
      width: '20 cm',
      packaging: 'Embalagem decorada com laço'
    },
    colors: ['Vermelho', 'Rosa', 'Dourado'],
    care: [
      'Mantenha em local fresco',
      'Evite exposição ao sol',
      'Gipsofila: não molhar diretamente'
    ],
    validity: 'Flores frescas duram de 5 a 7 dias'
  },
  {
    id: 9,
    name: 'Girassol Gourmet',
    description: 'Composto por uma unidade de girassol, mix de folhagens, embalagem kraft e Ferrero Rocher (3 unidades). Alegria e sabor em um só presente.',
    price: 75.00,
    image: girassolGourmet,
    category: 'presentes',
    dimensions: {
      height: '40 cm',
      width: '25 cm',
      packaging: 'Papel kraft com laço de ráfia'
    },
    colors: ['Amarelo', 'Verde', 'Dourado'],
    care: [
      'Girassóis bebem muita água',
      'Troque a água diariamente',
      'Chocolates: manter em local fresco',
      'Mantenha em local iluminado'
    ],
    validity: 'Flores: 5-8 dias | Chocolates: conforme embalagem'
  },
];

export const getProductById = (id: number): Product | undefined => {
  return products.find(p => p.id === id);
};
