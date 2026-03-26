import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { products } from '@/data/products';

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
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [shipping, setShipping] = useState<ShippingInfo | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load cart from localStorage initially (only for guests)
  useEffect(() => {
    if (!isAuthenticated) {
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
    }
  }, [isAuthenticated]);

  // Clear local cart when user logs out
  useEffect(() => {
    if (!isAuthenticated && !user) {
      // Clear localStorage cart when logged out
      localStorage.removeItem(CART_KEY);
      localStorage.removeItem(SHIPPING_KEY);
      setItems([]);
      setShipping(null);
    }
  }, [isAuthenticated, user]);

  // Sync cart with database when user logs in
  useEffect(() => {
    if (isAuthenticated && user) {
      syncCartFromDatabase();
    }
  }, [isAuthenticated, user?.id]);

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
        // Convert DB items to CartItem format
        const dbItems: CartItem[] = dbCartItems.map(dbItem => {
          const product = products.find(p => p.id === dbItem.product_id);
          if (product) {
            return {
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              quantity: dbItem.quantity,
            };
          }
          return null;
        }).filter(Boolean) as CartItem[];

        // Merge local cart with DB cart (DB takes priority)
        const localItems = JSON.parse(localStorage.getItem(CART_KEY) || '[]') as CartItem[];
        const mergedItems = [...dbItems];
        
        // Add local items not in DB
        localItems.forEach(localItem => {
          if (!mergedItems.some(item => item.id === localItem.id)) {
            mergedItems.push(localItem);
            // Also save to DB
            saveItemToDatabase(localItem.id, localItem.quantity);
          }
        });

        setItems(mergedItems);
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

  const addItem = useCallback((product: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const productKey = getCartItemKey(product);
      const existing = prev.find(item => getCartItemKey(item) === productKey);
      const newQuantity = existing ? existing.quantity + 1 : 1;
      
      // Sync with database
      if (user) {
        saveItemToDatabase(product.id, newQuantity);
      }

      if (existing) {
        return prev.map(item =>
          getCartItemKey(item) === productKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, [user]);

  const removeItem = useCallback((id: number, variant?: string) => {
    const key = getCartItemKey({ id, variant });
    setItems(prev => prev.filter(item => getCartItemKey(item) !== key));
    if (user) {
      removeItemFromDatabase(id);
    }
  }, [user]);

  const updateQuantity = useCallback((id: number, quantity: number, variant?: string) => {
    if (quantity <= 0) {
      removeItem(id, variant);
      return;
    }
    const key = getCartItemKey({ id, variant });
    setItems(prev =>
      prev.map(item =>
        getCartItemKey(item) === key ? { ...item, quantity } : item
      )
    );
    if (user) {
      saveItemToDatabase(id, quantity);
    }
  }, [user, removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setShipping(null);
    if (user) {
      clearCartInDatabase();
    }
  }, [user]);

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
    isSyncing,
  };
};
