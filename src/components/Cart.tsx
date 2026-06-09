import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ShoppingCart, Heart } from 'lucide-react';
import { useCartContext } from '@/contexts/CartContext';
import FloatingHearts from './FloatingHearts';

const Cart = () => {
  const navigate = useNavigate();
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    isOpen,
    closeCart,
  } = useCartContext();

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50"
        onClick={closeCart}
      />

      {/* Cart Panel */}
      <div className="fixed top-0 right-0 h-full w-full sm:w-[450px] bg-card z-50 shadow-2xl slide-in-right overflow-hidden">
        <div className="flex flex-col h-full relative">
          <FloatingHearts count={6} className="opacity-30" colorClass="text-romantic" />
          {/* Header */}
          <div className="relative z-10 flex items-center justify-between p-5 border-b border-border shrink-0 bg-gradient-to-r from-rose-500/10 via-pink-500/10 to-red-500/10">
            <div className="flex items-center gap-3">
              <ShoppingBag className="text-romantic" size={24} />
              <h2 className="font-serif text-2xl font-bold text-gradient-romantic">Seu Carrinho</h2>
              <Heart size={18} className="text-romantic fill-current animate-heart-beat" />
            </div>
            <button
              onClick={closeCart}
              className="p-2 hover:bg-accent rounded-full transition-colors"
              aria-label="Fechar carrinho"
            >
              <X size={24} />
            </button>
          </div>

          {/* Cart Items */}
          <div className="relative z-10 flex-1 overflow-y-auto p-5">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Heart size={64} className="text-romantic fill-current mb-4 animate-heart-beat" />
                <h3 className="font-serif text-xl font-semibold mb-2">
                  Seu carrinho está vazio
                </h3>
                <p className="text-muted-foreground">
                  Que tal escolher um presente especial para quem você ama? 💖
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.variant ? `${item.id}-${item.variant}` : item.id}
                    className="flex gap-4 p-3 bg-muted/50 rounded-xl scale-in"
                  >
                    {/* Image */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate mb-1">
                        {item.name}
                      </h4>
                      <p className="text-primary font-bold">
                        {formatPrice(item.price)}
                      </p>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-3 mt-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1, item.variant)}
                          className="w-7 h-7 flex items-center justify-center bg-card rounded-full hover:bg-accent transition-colors"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-semibold w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1, item.variant)}
                          className="w-7 h-7 flex items-center justify-center bg-card rounded-full hover:bg-accent transition-colors"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeItem(item.id, item.variant)}
                      className="self-start p-2 text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remover item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer with Checkout */}
          {items.length > 0 && (
            <div className="relative z-10 p-5 border-t border-border space-y-4 shrink-0 bg-card">
              {/* Totals */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Subtotal</span>
                  <span className="text-2xl font-bold text-gradient-romantic">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Frete calculado na finalização
                </p>
              </div>

              {/* Actions */}
              <button
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-2 text-lg bg-gradient-romantic text-white px-6 py-3 rounded-full font-medium transition-all duration-300 hover:-translate-y-0.5 shadow-romantic hover:shadow-xl"
              >
                <Heart size={20} className="fill-current" />
                Finalizar Compra
              </button>

              <button
                onClick={clearCart}
                className="w-full py-2 text-muted-foreground hover:text-destructive text-sm transition-colors"
              >
                Limpar carrinho
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Cart;
