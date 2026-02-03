import peluciaHelloKitty from '@/assets/products/pelucia-hello-kitty.jpeg';
import peluciaStitch36cm from '@/assets/products/pelucia-stitch-36cm.jpeg';
import peluciaStitch26cm from '@/assets/products/pelucia-stitch-26cm.jpeg';
import peluciaSnoopy from '@/assets/products/pelucia-snoopy.jpeg';
import peluciaEuTeAmo from '@/assets/products/pelucia-eu-te-amo.jpeg';
import peluciaStitchAngelAzul from '@/assets/products/pelucia-stitch-angel-azul.jpeg';
import peluciaStitchAngelRosa from '@/assets/products/pelucia-stitch-angel-rosa.jpeg';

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
  }
];

export const getExtraProductById = (id: number): ExtraProduct | undefined => {
  return extraProducts.find(p => p.id === id);
};
