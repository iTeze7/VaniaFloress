import peluciaHelloKitty from '@/assets/products/pelucia-hello-kitty.jpeg';
import peluciaStitch36cm from '@/assets/products/pelucia-stitch-36cm.jpeg';
import peluciaStitch26cm from '@/assets/products/pelucia-stitch-26cm.jpeg';
import peluciaSnoopy from '@/assets/products/pelucia-snoopy.jpeg';
import peluciaEuTeAmo from '@/assets/products/pelucia-eu-te-amo.jpeg';
import peluciaStitchAngelAzul from '@/assets/products/pelucia-stitch-angel-azul.jpeg';
import peluciaStitchAngelRosa from '@/assets/products/pelucia-stitch-angel-rosa.jpeg';
import peluciaSapoGigante from '@/assets/products/pelucia-sapo-gigante.jpeg';
import chocolateFerrero8 from '@/assets/products/chocolate-ferrero-8.jpeg';
import chocolateFerrero4 from '@/assets/products/chocolate-ferrero-4.jpeg';
import chocolateFerrero3 from '@/assets/products/chocolate-ferrero-3.jpeg';
import chocolateBis from '@/assets/products/chocolate-bis.jpeg';
import chocolateKitkat from '@/assets/products/chocolate-kitkat.jpeg';

export interface ExtraVariant {
  id: string;
  name: string;
  image: string;
  color: string;
}

export interface ExtraProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'pelucias' | 'chocolates';
  characteristics: string[];
  variants?: ExtraVariant[];
}

export const extraProducts: ExtraProduct[] = [
  {
    id: 101,
    name: 'Pelúcia Hello Kitty',
    description: 'Pelúcia fofinha da Hello Kitty com vestido rosa xadrez. Perfeita para presentear quem você ama.',
    price: 130.00,
    image: peluciaHelloKitty,
    category: 'pelucias',
    characteristics: [
      'Aproximadamente 26cm',
      'Material macio e de qualidade',
      'Ideal para presentear'
    ]
  },
  {
    id: 102,
    name: 'Pelúcia Stitch Grande',
    description: 'Pelúcia do personagem Stitch em tamanho grande. Um presente encantador para os fãs do personagem.',
    price: 280.00,
    image: peluciaStitch36cm,
    category: 'pelucias',
    characteristics: [
      'Aproximadamente 36cm',
      'Material super macio',
      'Perfeito para colecionadores'
    ]
  },
  {
    id: 103,
    name: 'Pelúcia Stitch',
    description: 'Pelúcia do personagem Stitch em tamanho médio. Fofo e abraçável.',
    price: 160.00,
    image: peluciaStitch26cm,
    category: 'pelucias',
    characteristics: [
      'Aproximadamente 26cm',
      'Material macio',
      'Design detalhado'
    ]
  },
  {
    id: 104,
    name: 'Pelúcia Snoopy',
    description: 'Pelúcia clássica do Snoopy. Um presente atemporal para todas as idades.',
    price: 130.00,
    image: peluciaSnoopy,
    category: 'pelucias',
    characteristics: [
      'Aproximadamente 26cm',
      'Material macio e resistente',
      'Personagem clássico'
    ]
  },
  {
    id: 105,
    name: 'Pelúcia Eu Te Amo',
    description: 'Ursinho fofo segurando um coração com a mensagem "Eu Te Amo". Perfeito para declarar seu amor.',
    price: 129.00,
    image: peluciaEuTeAmo,
    category: 'pelucias',
    characteristics: [
      'Aproximadamente 28cm',
      'Coração com mensagem bordada',
      'Ideal para presentes românticos'
    ]
  },
  {
    id: 106,
    name: 'Pelúcia Stitch e Angel',
    description: 'Pelúcia dos personagens Stitch e Angel. Escolha entre a versão azul (Stitch) ou rosa (Angel).',
    price: 143.00,
    image: peluciaStitchAngelAzul,
    category: 'pelucias',
    characteristics: [
      'Aproximadamente 24cm',
      'Duas opções de cores',
      'Material super macio'
    ],
    variants: [
      {
        id: 'stitch-azul',
        name: 'Stitch (Azul)',
        image: peluciaStitchAngelAzul,
        color: 'azul'
      },
      {
        id: 'angel-rosa',
        name: 'Angel (Rosa)',
        image: peluciaStitchAngelRosa,
        color: 'rosa'
      }
    ]
  },
  {
    id: 107,
    name: 'Pelúcia Sapo Gigante',
    description: 'Pelúcia de sapo gigante, super fofo e abraçável. Um presente inesquecível para quem você ama.',
    price: 680.00,
    image: peluciaSapoGigante,
    category: 'pelucias',
    characteristics: [
      'Aproximadamente 1,30m',
      'Material super macio',
      'Tamanho gigante ideal para abraçar'
    ]
  },
  {
    id: 201,
    name: 'Caixa Ferrero Rocher (8 unidades)',
    description: 'Caixa de Ferrero Rocher com 8 unidades. O chocolate perfeito para acompanhar seu presente.',
    price: 58.00,
    image: chocolateFerrero8,
    category: 'chocolates',
    characteristics: [
      '8 unidades de Ferrero Rocher',
      'Embalagem original',
      'Ideal para presentear'
    ]
  },
  {
    id: 202,
    name: 'Caixa Ferrero Rocher (4 unidades)',
    description: 'Caixa de Ferrero Rocher com 4 unidades. Elegância e sabor em tamanho compacto.',
    price: 38.00,
    image: chocolateFerrero4,
    category: 'chocolates',
    characteristics: [
      '4 unidades de Ferrero Rocher',
      'Embalagem original',
      'Perfeito para complementar'
    ]
  },
  {
    id: 203,
    name: 'Trio Ferrero Rocher (3 unidades)',
    description: 'Trio de Ferrero Rocher com 3 unidades. Uma doce lembrança para quem você ama.',
    price: 24.00,
    image: chocolateFerrero3,
    category: 'chocolates',
    characteristics: [
      '3 unidades de Ferrero Rocher',
      'Embalagem original',
      'Opção econômica e deliciosa'
    ]
  },
  {
    id: 204,
    name: 'Caixa de Bis',
    description: 'Caixa de Bis, o chocolate crocante que todo mundo ama. Perfeito para acompanhar seu presente.',
    price: 19.00,
    image: chocolateBis,
    category: 'chocolates',
    characteristics: [
      'Caixa com várias unidades',
      'Chocolate super crocante',
      'Ideal para compartilhar'
    ]
  },
  {
    id: 205,
    name: 'Kit Kat',
    description: 'Barra de Kit Kat, o chocolate wafer irresistível. Uma delícia para complementar seu presente.',
    price: 12.00,
    image: chocolateKitkat,
    category: 'chocolates',
    characteristics: [
      'Barra individual',
      'Chocolate com wafer crocante',
      'Sabor clássico'
    ]
  }
];

export const getExtraProductById = (id: number): ExtraProduct | undefined => {
  return extraProducts.find(p => p.id === id);
};
