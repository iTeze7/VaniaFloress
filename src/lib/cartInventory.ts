import type { CartItem } from '@/hooks/useCart';

export interface InventoryProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  is_active: boolean;
}

export const cartQuantity = (items: CartItem[], id: number) =>
  items.filter(item => item.id === id).reduce((sum, item) => sum + item.quantity, 0);

export function reconcileCart(items: CartItem[], products: InventoryProduct[]): CartItem[] {
  const inventory = new Map(products.map(product => [product.id, product]));
  const used = new Map<number, number>();
  return items.flatMap(item => {
    const product = inventory.get(item.id);
    if (!product?.is_active) return [];
    const remaining = Math.max(0, product.stock - (used.get(item.id) || 0));
    const quantity = Math.min(Math.max(0, Math.floor(item.quantity)), remaining);
    if (!quantity) return [];
    used.set(item.id, (used.get(item.id) || 0) + quantity);
    return [{ ...item, quantity, price: Number(product.price),
      name: item.variant ? `${product.name} (${item.variant})` : product.name }];
  });
}

export const money = (value: number) => Math.round(value * 100) / 100;
export const cartSubtotal = (items: CartItem[]) =>
  money(items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100);
