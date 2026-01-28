// Tabela de frete por região baseada no CEP
// Formato: prefixo do CEP -> { nome da região, valor do frete }

export interface ShippingRegion {
  name: string;
  price: number;
  estimatedDays: string;
}

export interface ShippingResult {
  success: boolean;
  region?: ShippingRegion;
  error?: string;
}

// Configuração de frete por região (baseado nos primeiros dígitos do CEP)
// Ajuste conforme a localização da floricultura
const shippingTable: Record<string, ShippingRegion> = {
  // São Paulo Capital - Região Central
  '010': { name: 'Centro SP', price: 10.00, estimatedDays: '1 dia útil' },
  '011': { name: 'Centro SP', price: 10.00, estimatedDays: '1 dia útil' },
  '012': { name: 'Centro SP', price: 10.00, estimatedDays: '1 dia útil' },
  '013': { name: 'Zona Sul SP', price: 12.00, estimatedDays: '1 dia útil' },
  '014': { name: 'Zona Sul SP', price: 12.00, estimatedDays: '1 dia útil' },
  '015': { name: 'Zona Oeste SP', price: 12.00, estimatedDays: '1 dia útil' },
  '020': { name: 'Zona Norte SP', price: 12.00, estimatedDays: '1 dia útil' },
  '021': { name: 'Zona Norte SP', price: 12.00, estimatedDays: '1 dia útil' },
  '030': { name: 'Zona Leste SP', price: 15.00, estimatedDays: '1-2 dias úteis' },
  '031': { name: 'Zona Leste SP', price: 15.00, estimatedDays: '1-2 dias úteis' },
  '040': { name: 'Zona Sul SP', price: 15.00, estimatedDays: '1-2 dias úteis' },
  '041': { name: 'Zona Sul SP', price: 15.00, estimatedDays: '1-2 dias úteis' },
  '050': { name: 'Zona Oeste SP', price: 15.00, estimatedDays: '1-2 dias úteis' },
  '051': { name: 'Zona Oeste SP', price: 15.00, estimatedDays: '1-2 dias úteis' },
  // Grande São Paulo
  '060': { name: 'Grande SP', price: 20.00, estimatedDays: '1-2 dias úteis' },
  '061': { name: 'Grande SP', price: 20.00, estimatedDays: '1-2 dias úteis' },
  '062': { name: 'Grande SP', price: 20.00, estimatedDays: '1-2 dias úteis' },
  '063': { name: 'Grande SP', price: 22.00, estimatedDays: '2 dias úteis' },
  '064': { name: 'Grande SP', price: 22.00, estimatedDays: '2 dias úteis' },
  '065': { name: 'Grande SP', price: 22.00, estimatedDays: '2 dias úteis' },
  '066': { name: 'Grande SP', price: 25.00, estimatedDays: '2 dias úteis' },
  '067': { name: 'Grande SP', price: 25.00, estimatedDays: '2 dias úteis' },
  '068': { name: 'Grande SP', price: 25.00, estimatedDays: '2 dias úteis' },
  '069': { name: 'Grande SP', price: 25.00, estimatedDays: '2-3 dias úteis' },
  // Interior SP (mais distante)
  '070': { name: 'Interior SP', price: 30.00, estimatedDays: '2-3 dias úteis' },
  '080': { name: 'Interior SP', price: 30.00, estimatedDays: '2-3 dias úteis' },
  '090': { name: 'Interior SP', price: 35.00, estimatedDays: '3 dias úteis' },
};

// Frete padrão para regiões não mapeadas mas dentro de SP
const defaultSPShipping: ShippingRegion = {
  name: 'Interior SP',
  price: 35.00,
  estimatedDays: '3-5 dias úteis'
};

export const calculateShipping = (cep: string): ShippingResult => {
  // Remove caracteres não numéricos
  const cleanCep = cep.replace(/\D/g, '');

  // Valida o formato do CEP
  if (cleanCep.length !== 8) {
    return {
      success: false,
      error: 'CEP inválido. Digite 8 números.'
    };
  }

  // Pega os 3 primeiros dígitos para identificar a região
  const prefix = cleanCep.substring(0, 3);

  // Verifica se a região está na tabela
  if (shippingTable[prefix]) {
    return {
      success: true,
      region: shippingTable[prefix]
    };
  }

  // CEPs de São Paulo começam com 0 ou 1
  const firstDigit = cleanCep.charAt(0);
  if (firstDigit === '0' || firstDigit === '1') {
    return {
      success: true,
      region: defaultSPShipping
    };
  }

  // Região não atendida
  return {
    success: false,
    error: 'Infelizmente não entregamos nesta região. Entre em contato pelo WhatsApp para verificar disponibilidade.'
  };
};

export const formatCep = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 5) {
    return numbers;
  }
  return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`;
};
