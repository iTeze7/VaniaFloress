export interface CheckoutExtra {
  id: string;
  name: string;
  price: number;
  category: 'cartao' | 'placa' | 'cartao_personalizado';
}

export const checkoutExtras: CheckoutExtra[] = [
  // Cartões tamanho P
  {
    id: 'cartao-romantico-p',
    name: 'Cartão com mensagens prontas romântico, tamanho P',
    price: 11.00,
    category: 'cartao',
  },
  {
    id: 'cartao-aniversario-p',
    name: 'Cartão com mensagens prontas aniversário, tamanho P',
    price: 11.00,
    category: 'cartao',
  },
  {
    id: 'cartao-queridas-p',
    name: 'Cartão com mensagens prontas pessoas queridas, tamanho P',
    price: 11.00,
    category: 'cartao',
  },
  {
    id: 'cartao-casamento-p',
    name: 'Cartão com mensagens prontas aniversário de casamento, tamanho P',
    price: 11.00,
    category: 'cartao',
  },
  // Cartões tamanho M
  {
    id: 'cartao-romantico-m',
    name: 'Cartão com mensagens prontas romântico, tamanho M',
    price: 16.00,
    category: 'cartao',
  },
  {
    id: 'cartao-aniversario-m',
    name: 'Cartão com mensagens prontas aniversário, tamanho M',
    price: 16.00,
    category: 'cartao',
  },
  {
    id: 'cartao-queridas-m',
    name: 'Cartão com mensagens prontas pessoas queridas, tamanho M',
    price: 16.00,
    category: 'cartao',
  },
  // Cartão com mensagens ousadas
  {
    id: 'cartao-ousadas',
    name: 'Cartão com mensagens Ousadas',
    price: 9.00,
    category: 'cartao',
  },
  // Placas temáticas
  {
    id: 'placa-aniversario',
    name: 'Placa temática aniversário',
    price: 10.00,
    category: 'placa',
  },
  {
    id: 'placa-romantica',
    name: 'Placa temática romântica',
    price: 10.00,
    category: 'placa',
  },
  {
    id: 'placa-queridas',
    name: 'Placa temática para pessoas queridas',
    price: 10.00,
    category: 'placa',
  },
  // Cartão personalizado
  {
    id: 'cartao-personalizado',
    name: 'Cartão com sua própria mensagem',
    price: 7.00,
    category: 'cartao_personalizado',
  },
];
