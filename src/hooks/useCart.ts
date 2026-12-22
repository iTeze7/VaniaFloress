import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { products } from '@/data/products';
import { cartQuantity, reconcileCart, cartSubtotal, money } from '@/lib/cartInventory';
import { toast } from 'sonner';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
  variant?: string;
}

const getCartItemKey = (item: { id: number; variant?: string }) =>
  item.variant ? `${item.id}__${item.variant}` : `${item.id}`;

export interface ShippingInfo {
  cep: string;
  regionName: string;
  price: number;
  estimatedDays: string;
  deliveryType: 'delivery' | 'pickup';
}

const CART_KEY = 'vaniaflores_cart';
const SHIPPING_KEY = 'vaniaflores_shipping';

export const useCart = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [shipping, setShipping] = useState<ShippingInfo | null>(null);
  const [isSyncing, setIsSyncing] = useState(true);

  const itemsRef = useRef(items);
  const mutationQueue = useRef<Promise<unknown>>(Promise.resolve());
  const [stockById, setStockById] = useState<Record<number, number>>({});
  const commitItems = (next: CartItem[]) => {
    itemsRef.current = next;
    setItems(next);
  };
  useEffect(() => { itemsRef.current = items; }, [items]);

  // Load cart from localStorage initially (only for guests) and refresh prices from DB
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart) as CartItem[];
          void refreshPricesFromDatabase(parsed).then(commitItems).finally(() => setIsSyncing(false));
        } catch {
          commitItems([]);
          setIsSyncing(false);
        }
      } else {
        commitItems([]);
        setIsSyncing(false);
      }

      const savedShipping = localStorage.getItem(SHIPPING_KEY);
      if (savedShipping) {
        try {
          setShipping(JSON.parse(savedShipping));
        } catch {
          setShipping(null);
        }
      }
    }
  }, [isAuthenticated, authLoading]);

  const previousUser = useRef(user?.id);
  useEffect(() => {
    if (previousUser.current && !user) {
      localStorage.removeItem(CART_KEY);
      localStorage.removeItem(SHIPPING_KEY);
      commitItems([]);
      setShipping(null);
    }
    previousUser.current = user?.id;
  }, [user]);

  // Sync cart with database when user logs in
  useEffect(() => {
    if (isAuthenticated && user) {
      syncCartFromDatabase();
    }
  }, [isAuthenticated, user?.id]);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (!isSyncing) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, isSyncing]);

  // Save shipping to localStorage whenever it changes
  useEffect(() => {
    if (isSyncing) return;
    if (shipping) {
      localStorage.setItem(SHIPPING_KEY, JSON.stringify(shipping));
    } else {
      localStorage.removeItem(SHIPPING_KEY);
    }
  }, [shipping, isSyncing]);

  // Refresh prices from database for all items in cart
  const refreshPricesFromDatabase = async (currentItems: CartItem[]): Promise<CartItem[]> => {
    if (currentItems.length === 0) return currentItems;
    const ids = Array.from(new Set(currentItems.map(i => i.id)));
    const { data, error } = await supabase
      .from('products')
      .select('id, name, price, image_url, stock, is_active')
      .in('id', ids);
    if (error || !data) return currentItems;
    setStockById(prev => ({ ...prev, ...Object.fromEntries(ids.map(id => [id, 0])),
      ...Object.fromEntries(data.map(p => [p.id, p.is_active ? p.stock : 0])) }));
    return reconcileCart(currentItems, data);
  };

  // Fetch cart from database and merge with local cart
  const syncCartFromDatabase = async () => {
    if (!user) return;
    
    setIsSyncing(true);
    try {
      const { data: dbCartItems, error } = await supabase
        .from('cart_items')
        .select('product_id, quantity')
        .eq('user_id', user.id);

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error fetching cart:', error);
        }
        return;
      }

      if (dbCartItems && dbCartItems.length > 0) {
        // Fetch fresh product data from DB (always use latest prices)
        const productIds = dbCartItems.map(i => i.product_id);
        const { data: dbProducts } = await supabase
          .from('products')
          .select('id, name, price, image_url, stock, is_active')
          .in('id', productIds);
        const dbProductMap = new Map((dbProducts || []).map(p => [p.id, p]));

        // Convert DB items to CartItem format using fresh DB data (fallback to static)
        const dbItems: CartItem[] = dbCartItems.map(dbItem => {
          const dbProduct = dbProductMap.get(dbItem.product_id);
          const staticProduct = products.find(p => p.id === dbItem.product_id);
          if (dbProduct) {
            return {
              id: dbProduct.id,
              name: dbProduct.name,
              price: Number(dbProduct.price),
              image: dbProduct.image_url || staticProduct?.image || '/placeholder.svg',
              quantity: dbItem.quantity,
            };
          }
          return null;
        }).filter(Boolean) as CartItem[];

        // Merge local cart with DB cart (DB takes priority)
        const localItems = JSON.parse(localStorage.getItem(CART_KEY) || '[]') as CartItem[];
        // Refresh local items prices too
        const refreshedLocal = await refreshPricesFromDatabase(localItems);
        const mergedItems = [...dbItems];
        
        // Add local items not in DB
        refreshedLocal.forEach(localItem => {
          if (!mergedItems.some(item => item.id === localItem.id)) {
            mergedItems.push(localItem);
            // Also save to DB
            saveItemToDatabase(localItem.id, localItem.quantity);
          }
        });

        commitItems(await refreshPricesFromDatabase(mergedItems));
      } else {
        // No DB items, but refresh local cart prices anyway
        const localItems = JSON.parse(localStorage.getItem(CART_KEY) || '[]') as CartItem[];
        if (localItems.length > 0) {
          const refreshed = await refreshPricesFromDatabase(localItems);
          commitItems(refreshed);
        }
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Save item to database
  const saveItemToDatabase = async (productId: number, quantity: number) => {
    if (!user) return;

    await supabase
      .from('cart_items')
      .upsert({
        user_id: user.id,
        product_id: productId,
        quantity,
      }, {
        onConflict: 'user_id,product_id',
      });
  };

  // Remove item from database
  const removeItemFromDatabase = async (productId: number) => {
    if (!user) return;

    await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', productId);
  };

  // Clear cart in database
  const clearCartInDatabase = async () => {
    if (!user) return;

    await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id);
  };

  const enqueue = (action: () => Promise<boolean>) => {
    const result = mutationQueue.current.then(action, action);
    mutationQueue.current = result.catch(() => false);
    return result;
  };

  const validateCart = async () => {
    const current = itemsRef.current;
    if (!current.length) return false;
    const { data, error } = await supabase.from('products')
      .select('id, name, price, stock, is_active').in('id', [...new Set(current.map(i => i.id))]);
    if (error || !data) {
      toast.error('Não foi possível conferir o estoque. Tente novamente.');
      return false;
    }
    const next = reconcileCart(current, data);
    setStockById(prev => ({ ...prev, ...Object.fromEntries(current.map(i => [i.id, 0])),
      ...Object.fromEntries(data.map(p => [p.id, p.is_active ? p.stock : 0])) }));
    if (JSON.stringify(next) !== JSON.stringify(current)) {
      commitItems(next);
      if (user) {
        for (const id of new Set(current.map(i => i.id))) {
          const quantity = cartQuantity(next, id);
          if (quantity) await saveItemToDatabase(id, quantity);
          else await removeItemFromDatabase(id);
        }
      }
      toast.error('O estoque ou preço mudou. Ajustamos seu carrinho; confira antes de pagar.');
      return false;
    }
    return true;
  };

  const canAddItem = (id: number, fallbackStock?: number) => {
    const stock = fallbackStock ?? stockById[id];
    return stock === undefined || cartQuantity(items, id) < stock;
  };

  const addItem = (product: Omit<CartItem, 'quantity'>): Promise<boolean> => enqueue(async () => {
    const { data, error } = await supabase.from('products')
      .select('id, name, price, stock, is_active').eq('id', product.id).maybeSingle();
    if (error) { toast.error('Não foi possível conferir o estoque. Tente novamente.'); return false; }
    const stock = data?.is_active ? data.stock : 0;
    setStockById(prev => ({ ...prev, [product.id]: stock }));
    const current = itemsRef.current;
    if (!data?.is_active || stock <= 0 || cartQuantity(current, product.id) >= stock) {
      toast.error(stock > 0 ? 'Você já adicionou todo o estoque disponível deste produto.' : 'Este produto não está disponível.');
      return false;
    }
    const key = getCartItemKey(product);
    const existing = current.find(i => getCartItemKey(i) === key);
    const fresh = { ...product, price: Number(data.price) };
    const next = existing ? current.map(i => getCartItemKey(i) === key
      ? { ...i, price: fresh.price, quantity: i.quantity + 1 } : i) : [...current, { ...fresh, quantity: 1 }];
    commitItems(next);
    if (user) await saveItemToDatabase(product.id, cartQuantity(next, product.id));
    return true;
  });

  const removeItem = useCallback((id: number, variant?: string) => {
    const key = getCartItemKey({ id, variant });
    const next = itemsRef.current.filter(item => getCartItemKey(item) !== key);
    commitItems(next);
    if (user) {
      const quantity = cartQuantity(next, id);
      if (quantity) saveItemToDatabase(id, quantity);
      else removeItemFromDatabase(id);
    }
  }, [user]);

  const updateQuantity = (id: number, quantity: number, variant?: string) => enqueue(async () => {
    if (quantity <= 0) { removeItem(id, variant); return true; }
    const { data, error } = await supabase.from('products')
      .select('id, name, price, stock, is_active').eq('id', id).maybeSingle();
    if (error) { toast.error('Não foi possível conferir o estoque. Tente novamente.'); return false; }
    const stock = data?.is_active ? data.stock : 0;
    setStockById(prev => ({ ...prev, [id]: stock }));
    const current = itemsRef.current;
    const key = getCartItemKey({ id, variant });
    const others = current.filter(i => i.id === id && getCartItemKey(i) !== key)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (quantity + others > stock) {
      toast.error('Quantidade maior que o estoque disponível.');
      return false;
    }
    const next = current.map(i => getCartItemKey(i) === key ? { ...i, quantity, price: Number(data.price) } : i);
    commitItems(next);
    if (user) await saveItemToDatabase(id, cartQuantity(next, id));
    return true;
  });

  const clearCart = useCallback(() => {
    commitItems([]);
    setShipping(null);
    if (user) {
      clearCartInDatabase();
    }
  }, [user]);

  const updateShipping = useCallback((info: ShippingInfo | null) => {
    setShipping(info);
  }, []);

  const subtotal = cartSubtotal(items);
  const shippingCost = shipping?.price || 0;
  const total = money(subtotal + shippingCost);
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
    canAddItem,
    validateCart,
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
    isSyncing,
  };
};
