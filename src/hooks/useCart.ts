import { useState, useEffect, useCallback } from 'react';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface ShippingInfo {
  cep: string;
  regionName: string;
  price: number;
  estimatedDays: string;
}

const CART_KEY = 'vaniaflores_cart';
const SHIPPING_KEY = 'vaniaflores_shipping';

export const useCart = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [shipping, setShipping] = useState<ShippingInfo | null>(null);

  // Load cart and shipping from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_KEY);
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch {
        setItems([]);
      }
    }

    const savedShipping = localStorage.getItem(SHIPPING_KEY);
    if (savedShipping) {
      try {
        setShipping(JSON.parse(savedShipping));
      } catch {
        setShipping(null);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  // Save shipping to localStorage whenever it changes
  useEffect(() => {
    if (shipping) {
      localStorage.setItem(SHIPPING_KEY, JSON.stringify(shipping));
    } else {
      localStorage.removeItem(SHIPPING_KEY);
    }
  }, [shipping]);

  const addItem = useCallback((product: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setShipping(null);
  }, []);

  const updateShipping = useCallback((info: ShippingInfo | null) => {
    setShipping(info);
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = shipping?.price || 0;
  const total = subtotal + shippingCost;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen(prev => !prev), []);

  const getWhatsAppMessage = useCallback(() => {
    if (items.length === 0) return '';
    
    let message = '🌸 *Pedido Vânia Flores*\n\n';
    message += '*Produtos:*\n';
    
    items.forEach(item => {
      message += `• ${item.name} x${item.quantity} - R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}\n`;
    });
    
    message += `\n*Subtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}*`;
    
    if (shipping) {
      message += `\n*Frete (${shipping.regionName}): R$ ${shipping.price.toFixed(2).replace('.', ',')}*`;
      message += `\n*CEP: ${shipping.cep}*`;
      message += `\n*Prazo: ${shipping.estimatedDays}*`;
    }
    
    message += `\n\n*TOTAL: R$ ${total.toFixed(2).replace('.', ',')}*`;
    message += '\n\nGostaria de finalizar meu pedido! 💐';
    
    return encodeURIComponent(message);
  }, [items, subtotal, shipping, total]);

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    total,
    itemCount,
    isOpen,
    openCart,
    closeCart,
    toggleCart,
    getWhatsAppMessage,
    shipping,
    updateShipping,
  };
};
