import React, { createContext, useContext, ReactNode } from 'react';
import { useCart, CartItem, ShippingInfo } from '@/hooks/useCart';

interface CartContextType {
  items: CartItem[];
  addItem: (product: Omit<CartItem, 'quantity'>) => Promise<boolean>;
  canAddItem: (id: number, stock?: number) => boolean;
  validateCart: () => Promise<boolean>;
  removeItem: (id: number, variant?: string) => void;
  updateQuantity: (id: number, quantity: number, variant?: string) => void;
  clearCart: () => void;
  subtotal: number;
  total: number;
  itemCount: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  getWhatsAppMessage: () => string;
  shipping: ShippingInfo | null;
  updateShipping: (info: ShippingInfo | null) => void;
  isSyncing: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const cart = useCart();

  return (
    <CartContext.Provider value={cart}>
      {children}
    </CartContext.Provider>
  );
};

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
};
