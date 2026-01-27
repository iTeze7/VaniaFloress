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
}

export const products: Product[] = [
  {
    id: 1,
    name: 'Cesta Amor Completo',
    description: 'Cesta romântica com urso de pelúcia, chocolates variados e laço decorativo vermelho',
    price: 189.90,
    image: cestaUrso,
    category: 'cestas',
  },
  {
    id: 2,
    name: 'Buquê Paixão com Urso',
    description: 'Rosas vermelhas naturais com mosquitinho, alstroemérias e urso de pelúcia',
    price: 159.90,
    image: buqueRosasUrso,
    category: 'flores',
  },
  {
    id: 3,
    name: 'Buquê Rosas Encantadas',
    description: 'Mix de rosas pink e vermelhas com alstroemérias e acabamento delicado',
    price: 129.90,
    image: buqueRosasPink,
    category: 'flores',
  },
  {
    id: 4,
    name: 'Ferrero Rocher Floral',
    description: 'Caixa Ferrero Rocher decorada com rosa e flores naturais',
    price: 119.90,
    image: ferreroFlores,
    category: 'presentes',
  },
  {
    id: 5,
    name: 'Buquê Elegância Branca',
    description: 'Rosas brancas com alstroemérias, mosquitinho e acabamento dourado',
    price: 149.90,
    image: buqueBranco,
    category: 'flores',
  },
  {
    id: 6,
    name: 'Buquê Alegria Colorida',
    description: 'Mix vibrante de gérberas coloridas com alstroemérias e acabamento pastel',
    price: 139.90,
    image: buqueColorido,
    category: 'flores',
  },
];
