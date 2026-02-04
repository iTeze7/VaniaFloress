import { useState } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, CreditCard, Truck, MapPin, AlertCircle, Check, Store, Loader2 } from 'lucide-react';
import { useCartContext } from '@/contexts/CartContext';
import { calculateShipping, formatCep } from '@/utils/shipping';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Cart = () => {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    total,
    isOpen,
    closeCart,
    shipping,
    updateShipping,
  } = useCartContext();

  const { toast } = useToast();
  const [cep, setCep] = useState(shipping?.cep || '');
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>(shipping?.deliveryType || 'delivery');

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const handleCepChange = (value: string) => {
    const formatted = formatCep(value);
    setCep(formatted);
    setShippingError(null);
  };

  const handleCalculateShipping = () => {
    setIsCalculating(true);
    
    setTimeout(() => {
      const result = calculateShipping(cep);
      
      if (result.success && result.region) {
        updateShipping({
          cep: cep,
          regionName: result.region.name,
          price: result.region.price,
          estimatedDays: result.region.estimatedDays,
          deliveryType: 'delivery',
        });
        setDeliveryType('delivery');
        setShippingError(null);
      } else {
        updateShipping(null);
        setShippingError(result.error || 'Erro ao calcular frete');
      }
      
      setIsCalculating(false);
    }, 500);
  };

  const handleSelectPickup = () => {
    setDeliveryType('pickup');
    updateShipping({
      cep: '',
      regionName: 'Retirada no local',
      price: 0,
      estimatedDays: 'Disponível para retirada',
      deliveryType: 'pickup',
    });
    setShippingError(null);
  };

  const handleSelectDelivery = () => {
    setDeliveryType('delivery');
    if (cep && cep.length >= 8) {
      handleCalculateShipping();
    } else {
      updateShipping(null);
    }
  };

  const handleCheckout = async () => {
    if (!shipping) return;

    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('pagbank-checkout', {
        body: {
          items: items.map(item => ({
            name: item.name,
            quantity: item.quantity,
            unit_amount: item.price,
          })),
          customer_name: 'Cliente',
          customer_email: '',
          customer_phone: '',
          shipping_price: shipping.price,
          delivery_type: shipping.deliveryType,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.checkout_url) {
        window.open(data.checkout_url, '_blank');
      } else {
        throw new Error('URL de checkout não recebida');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast({
        title: 'Erro no pagamento',
        description: 'Não foi possível processar o pagamento. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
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
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
            <div className="flex items-center gap-3">
              <ShoppingBag className="text-primary" size={24} />
              <h2 className="font-serif text-2xl font-bold">Seu Carrinho</h2>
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
          <div className="flex-1 overflow-y-auto p-5">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <span className="text-6xl mb-4">🌷</span>
                <h3 className="font-serif text-xl font-semibold mb-2">
                  Carrinho Vazio
                </h3>
                <p className="text-muted-foreground">
                  Adicione alguns produtos para começar
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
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
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center bg-card rounded-full hover:bg-accent transition-colors"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-semibold w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center bg-card rounded-full hover:bg-accent transition-colors"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeItem(item.id)}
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

          {/* Footer with Shipping & Checkout */}
          {items.length > 0 && (
            <div className="p-5 border-t border-border space-y-4 shrink-0 bg-card">
              {/* Delivery Type Selection */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Truck size={16} className="text-primary" />
                  Opção de entrega
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleSelectDelivery}
                    className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      deliveryType === 'delivery'
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-muted/50 text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    <Truck size={18} />
                    <span className="font-medium text-sm">Entrega</span>
                  </button>
                  <button
                    onClick={handleSelectPickup}
                    className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      deliveryType === 'pickup'
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-muted/50 text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    <Store size={18} />
                    <span className="font-medium text-sm">Retirar</span>
                  </button>
                </div>
              </div>

              {/* CEP Input - only for delivery */}
              {deliveryType === 'delivery' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <MapPin size={16} className="text-primary" />
                    Calcular Frete
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="00000-000"
                      value={cep}
                      onChange={(e) => handleCepChange(e.target.value)}
                      maxLength={9}
                      className="flex-1"
                    />
                    <button
                      onClick={handleCalculateShipping}
                      disabled={cep.length < 8 || isCalculating}
                      className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isCalculating ? '...' : 'Calcular'}
                    </button>
                  </div>

                  {/* Shipping Error */}
                  {shippingError && (
                    <div className="flex items-start gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" />
                      {shippingError}
                    </div>
                  )}
                </div>
              )}

              {/* Pickup Info */}
              {deliveryType === 'pickup' && (
                <div className="flex items-start gap-2 text-sm bg-secondary/50 p-3 rounded-lg">
                  <Store size={16} className="text-primary mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <span className="font-medium block">Retirar no local</span>
                    <span className="text-muted-foreground text-xs block mt-1">
                      Rua Benedito Valadares Ribeiro, 413 - Vila Nova Cumbica - Guarulhos
                    </span>
                    <span className="text-primary font-bold text-sm mt-1 block">Frete Grátis!</span>
                  </div>
                  <Check size={16} className="text-primary shrink-0" />
                </div>
              )}

              {/* Shipping Success - only for delivery */}
              {deliveryType === 'delivery' && shipping && shipping.deliveryType === 'delivery' && (
                <div className="flex items-start gap-2 text-sm bg-primary/10 p-3 rounded-lg">
                  <Truck size={16} className="text-primary mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{shipping.regionName}</span>
                      <span className="font-bold text-primary">{formatPrice(shipping.price)}</span>
                    </div>
                    <span className="text-muted-foreground text-xs">
                      Prazo: {shipping.estimatedDays}
                    </span>
                  </div>
                  <Check size={16} className="text-primary shrink-0" />
                </div>
              )}

              {/* Totals */}
              <div className="space-y-2 pt-2 border-t border-border">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Frete</span>
                  <span className={deliveryType === 'pickup' ? 'text-primary font-medium' : ''}>
                    {deliveryType === 'pickup' ? 'Grátis' : (shipping ? formatPrice(shipping.price) : '-')}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="font-medium">Total</span>
                  <span className="text-2xl font-bold text-primary">
                    {formatPrice(deliveryType === 'pickup' ? subtotal : total)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <button
                onClick={handleCheckout}
                disabled={!shipping || isProcessing}
                className="w-full btn-primary flex items-center justify-center gap-2 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <CreditCard size={20} />
                    Pagar com PagBank
                  </>
                )}
              </button>

              {!shipping && deliveryType === 'delivery' && (
                <p className="text-xs text-center text-muted-foreground">
                  Calcule o frete para finalizar a compra
                </p>
              )}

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
