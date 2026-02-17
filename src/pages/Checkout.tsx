import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, User, Truck, Gift, CreditCard, Check, Store, MapPin, MessageCircle, Clock, CalendarDays, Loader2, Copy, CheckCircle2 } from 'lucide-react';
import { useCartContext } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import AuthModal from '@/components/AuthModal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { checkoutExtras, CheckoutExtra } from '@/data/checkoutExtras';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const WHATSAPP_NUMBER = '5511974778870';

interface CustomerData {
  name: string;
  email: string;
  phone: string;
}

interface DeliveryData {
  type: 'delivery' | 'pickup';
  recipientName: string;
  address: string;
  cep: string;
  number: string;
  neighborhood: string;
  city: string;
  addressType: 'residential' | 'commercial';
  deliveryTimeSlot: 'morning' | 'afternoon' | 'saturday' | 'schedule' | '';
  pickupPersonName: string;
}

interface CardData {
  number: string;
  holderName: string;
  holderCpf: string;
  expMonth: string;
  expYear: string;
  cvv: string;
  installments: number;
}

type PaymentMethod = 'card' | 'pix';

const getAvailableTimeSlots = () => {
  const now = new Date();
  const day = now.getDay();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentMinutes = hours * 60 + minutes;
  const bufferMinutes = 90;

  const slots: { id: 'morning' | 'afternoon' | 'saturday'; label: string; available: boolean; isNextDay?: boolean }[] = [];

  let hasTodaySlot = false;

  if (day === 6) {
    const saturdayEnd = 14 * 60;
    const available = currentMinutes + bufferMinutes < saturdayEnd;
    if (available) hasTodaySlot = true;
    slots.push({ id: 'saturday', label: 'Hoje - Horário comercial (10h às 14h)', available });
  } else if (day >= 1 && day <= 5) {
    const morningEnd = 13 * 60;
    const afternoonEnd = 18 * 60;
    const morningAvail = currentMinutes + bufferMinutes < morningEnd;
    const afternoonAvail = currentMinutes + bufferMinutes < afternoonEnd;
    if (morningAvail || afternoonAvail) hasTodaySlot = true;
    slots.push({ id: 'morning', label: 'Hoje - Manhã (9h às 13h)', available: morningAvail });
    slots.push({ id: 'afternoon', label: 'Hoje - Tarde (14h às 18h)', available: afternoonAvail });
  }

  if (!hasTodaySlot) {
    const nextDay = (day + 1) % 7;
    if (nextDay === 6) {
      slots.length = 0;
      slots.push({ id: 'saturday', label: 'Amanhã (Sábado) - Horário comercial (10h às 14h)', available: true, isNextDay: true });
    } else if (nextDay === 0) {
      slots.length = 0;
      slots.push({ id: 'morning', label: 'Segunda-feira - Manhã (9h às 13h)', available: true, isNextDay: true });
      slots.push({ id: 'afternoon', label: 'Segunda-feira - Tarde (14h às 18h)', available: true, isNextDay: true });
    } else {
      const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
      slots.length = 0;
      slots.push({ id: 'morning', label: `Amanhã (${dayNames[nextDay]}) - Manhã (9h às 13h)`, available: true, isNextDay: true });
      slots.push({ id: 'afternoon', label: `Amanhã (${dayNames[nextDay]}) - Tarde (14h às 18h)`, available: true, isNextDay: true });
    }
  }

  return slots;
};

const STEPS = [
  { id: 1, name: 'Dados', icon: User },
  { id: 2, name: 'Entrega', icon: Truck },
  { id: 3, name: 'Adicionais', icon: Gift },
  { id: 4, name: 'Pagamento', icon: CreditCard },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, shipping, total, clearCart, updateShipping } = useCartContext();
  const { isAuthenticated, isLoading: authLoading, profile } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [customerData, setCustomerData] = useState<CustomerData>({
    name: '',
    email: '',
    phone: '',
  });
  const [deliveryData, setDeliveryData] = useState<DeliveryData>({
    type: shipping?.deliveryType || 'delivery',
    recipientName: '',
    address: '',
    cep: shipping?.cep || '',
    number: '',
    neighborhood: '',
    city: '',
    addressType: 'residential',
    deliveryTimeSlot: '',
    pickupPersonName: '',
  });
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [customCardMessage, setCustomCardMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Shipping calculation states
  const [shippingCalc, setShippingCalc] = useState<{ price: number; distance: number; estimatedDays: string; regionName: string } | null>(null);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);
  const [shippingError, setShippingError] = useState('');

  // Payment states
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'select' | 'pix_waiting' | 'card_form' | 'success'>('select');
  const [pixData, setPixData] = useState<{ qrCodeText: string; qrCodeImage: string; orderId: string } | null>(null);
  const [cardData, setCardData] = useState<CardData>({
    number: '',
    holderName: '',
    holderCpf: '',
    expMonth: '',
    expYear: '',
    cvv: '',
    installments: 1,
  });
  const [pixCopied, setPixCopied] = useState(false);
  const pixPollRef = useRef<NodeJS.Timeout | null>(null);

  const availableTimeSlots = useMemo(() => getAvailableTimeSlots(), []);

  useEffect(() => {
    if (items.length === 0 && paymentStep !== 'success') {
      navigate('/');
    }
  }, [items, navigate, paymentStep]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pixPollRef.current) clearInterval(pixPollRef.current);
    };
  }, []);

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (numbers.length <= 11) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const formatCep = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 5) return numbers;
    return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`;
  };

  const formatCardNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    const groups = numbers.match(/.{1,4}/g);
    return groups ? groups.join(' ') : numbers;
  };

  const formatCpf = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!customerData.name.trim()) newErrors.name = 'Nome é obrigatório';
    if (!customerData.email.trim()) newErrors.email = 'Email é obrigatório';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerData.email)) newErrors.email = 'Email inválido';
    if (!customerData.phone.trim()) newErrors.phone = 'Telefone é obrigatório';
    else if (customerData.phone.replace(/\D/g, '').length < 10) newErrors.phone = 'Telefone inválido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (deliveryData.type === 'delivery') {
      if (!deliveryData.recipientName.trim()) newErrors.recipientName = 'Nome do destinatário é obrigatório';
      if (!deliveryData.address.trim()) newErrors.address = 'Endereço é obrigatório';
      if (!deliveryData.cep.trim()) newErrors.cep = 'CEP é obrigatório';
      if (!deliveryData.number.trim()) newErrors.number = 'Número é obrigatório';
      if (!deliveryData.neighborhood.trim()) newErrors.neighborhood = 'Bairro é obrigatório';
      if (!deliveryData.city.trim()) newErrors.city = 'Cidade é obrigatória';
      if (!deliveryData.deliveryTimeSlot) newErrors.deliveryTimeSlot = 'Selecione um horário de entrega';
      if (!shippingCalc) newErrors.shipping = 'Calcule o frete antes de avançar';
    } else {
      if (!deliveryData.pickupPersonName.trim()) newErrors.pickupPersonName = 'Nome de quem vai retirar é obrigatório';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCalculateShipping = async () => {
    if (!deliveryData.address.trim() || !deliveryData.city.trim()) {
      setShippingError('Preencha o endereço e a cidade para calcular o frete.');
      return;
    }
    setIsCalculatingShipping(true);
    setShippingError('');
    setShippingCalc(null);
    try {
      const { data, error } = await supabase.functions.invoke('calculate-shipping', {
        body: {
          address: deliveryData.address,
          number: deliveryData.number,
          neighborhood: deliveryData.neighborhood,
          city: deliveryData.city,
          cep: deliveryData.cep,
        },
      });
      if (error) throw error;
      if (data.error) {
        setShippingError(data.error);
        return;
      }
      setShippingCalc({
        price: data.price,
        distance: data.distance,
        estimatedDays: data.estimatedDays,
        regionName: data.regionName,
      });
      // Update cart shipping context
      updateShipping({
        cep: deliveryData.cep,
        regionName: data.regionName,
        price: data.price,
        estimatedDays: data.estimatedDays,
        deliveryType: 'delivery',
      });
    } catch (err: any) {
      console.error('Shipping calc error:', err);
      setShippingError('Erro ao calcular frete. Verifique o endereço e tente novamente.');
    } finally {
      setIsCalculatingShipping(false);
    }
  };

  const validateCardData = () => {
    const newErrors: Record<string, string> = {};
    const cardNum = cardData.number.replace(/\s/g, '');
    if (cardNum.length < 13 || cardNum.length > 19) newErrors.cardNumber = 'Número do cartão inválido';
    if (!cardData.holderName.trim()) newErrors.cardHolder = 'Nome do titular é obrigatório';
    const cpfDigits = cardData.holderCpf.replace(/\D/g, '');
    if (cpfDigits.length !== 11) newErrors.cardCpf = 'CPF inválido';
    if (!cardData.expMonth || !cardData.expYear) newErrors.cardExp = 'Data de validade inválida';
    if (cardData.cvv.length < 3) newErrors.cardCvv = 'CVV inválido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    if (paymentStep !== 'select') {
      setPaymentStep('select');
      if (pixPollRef.current) clearInterval(pixPollRef.current);
      return;
    }
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleExtra = (id: string) => {
    setSelectedExtras(prev => 
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const extrasTotal = selectedExtras.reduce((sum, id) => {
    const extra = checkoutExtras.find(e => e.id === id);
    return sum + (extra?.price || 0);
  }, 0);

  const shippingPrice = deliveryData.type === 'pickup' ? 0 : (shippingCalc?.price || 0);
  const finalTotal = subtotal + shippingPrice + extrasTotal;

  const saveOrderToDatabase = async (paymentId?: string) => {
    try {
      const orderShippingPrice = deliveryData.type === 'pickup' ? 0 : (shippingCalc?.price || 0);
      const notesArr: string[] = [];
      if (deliveryData.deliveryTimeSlot) {
        const slotLabel = deliveryData.deliveryTimeSlot === 'morning' ? 'Manhã (9h às 13h)' :
          deliveryData.deliveryTimeSlot === 'afternoon' ? 'Tarde (14h às 18h)' :
          deliveryData.deliveryTimeSlot === 'saturday' ? 'Sábado (10h às 14h)' :
          deliveryData.deliveryTimeSlot === 'schedule' ? 'Agendamento para outro dia' : '';
        if (slotLabel) notesArr.push(`Horário: ${slotLabel}`);
      }
      if (customCardMessage) notesArr.push(`Cartão personalizado: "${customCardMessage}"`);
      selectedExtras.forEach(id => {
        const extra = checkoutExtras.find(e => e.id === id);
        if (extra && id !== 'cartao-personalizado') notesArr.push(`Adicional: ${extra.name}`);
      });

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_name: customerData.name,
          customer_email: customerData.email,
          customer_phone: customerData.phone,
          shipping_address: deliveryData.type === 'delivery'
            ? `${deliveryData.address}, ${deliveryData.number} - ${deliveryData.neighborhood}, ${deliveryData.city}`
            : 'Retirada no local',
          shipping_cep: deliveryData.cep || null,
          shipping_price: orderShippingPrice,
          subtotal: subtotal + extrasTotal,
          total: finalTotal,
          status: 'preparing',
          payment_method: paymentMethod === 'pix' ? 'PIX' : 'Cartão',
          payment_id: paymentId || null,
          notes: notesArr.length > 0 ? notesArr.join(' | ') : null,
        })
        .select('id')
        .single();

      if (orderError) {
        if (import.meta.env.DEV) console.error('Order save error:', orderError);
        return null;
      }

      if (order) {
        const orderItems = items.map(item => ({
          order_id: order.id,
          product_id: item.id,
          product_name: item.name,
          product_price: item.price,
          quantity: item.quantity,
          total: item.price * item.quantity,
        }));
        await supabase.from('order_items').insert(orderItems);

        for (const item of items) {
          await (supabase.rpc as any)('decrement_stock', {
            p_product_id: item.id,
            p_quantity: item.quantity,
          });
        }
      }

      return order?.id;
    } catch (err) {
      if (import.meta.env.DEV) console.error('Error saving order:', err);
      return null;
    }
  };

  const handlePixPayment = async () => {
    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('pagbank-payment', {
        body: {
          action: 'create_pix',
          orderData: {
            referenceId: `VF-${Date.now()}`,
            customerName: customerData.name,
            customerEmail: customerData.email,
            customerPhone: customerData.phone,
            items: items.map(item => ({
              name: item.name,
              quantity: item.quantity,
              price: item.price,
            })),
            totalAmount: finalTotal,
          },
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setPixData({
        qrCodeText: data.qrCodeText,
        qrCodeImage: data.qrCodeImage,
        orderId: data.orderId,
      });
      setPaymentStep('pix_waiting');

      // Start polling for payment status
      pixPollRef.current = setInterval(async () => {
        try {
          const { data: statusData } = await supabase.functions.invoke('pagbank-payment', {
            body: { action: 'check_status', orderId: data.orderId },
          });

          if (statusData?.status === 'PAID') {
            if (pixPollRef.current) clearInterval(pixPollRef.current);
            await saveOrderToDatabase(data.orderId);
            setPaymentStep('success');
            clearCart();
            toast.success('Pagamento confirmado! 🎉');
          }
        } catch {
          // Ignore polling errors
        }
      }, 5000);
    } catch (err: any) {
      console.error('PIX error:', err);
      toast.error('Erro ao gerar PIX. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardPayment = async () => {
    if (!validateCardData()) return;

    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('pagbank-payment', {
        body: {
          action: 'create_card',
          orderData: {
            referenceId: `VF-${Date.now()}`,
            customerName: customerData.name,
            customerEmail: customerData.email,
            customerPhone: customerData.phone,
            items: items.map(item => ({
              name: item.name,
              quantity: item.quantity,
              price: item.price,
            })),
            totalAmount: finalTotal,
            card: {
              number: cardData.number,
              holderName: cardData.holderName,
              holderCpf: cardData.holderCpf,
              expMonth: cardData.expMonth,
              expYear: cardData.expYear,
              cvv: cardData.cvv,
              installments: cardData.installments,
            },
          },
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      if (data.status === 'PAID' || data.status === 'AUTHORIZED') {
        await saveOrderToDatabase(data.orderId);
        setPaymentStep('success');
        clearCart();
        toast.success('Pagamento aprovado! 🎉');
      } else {
        toast.error('Pagamento não aprovado. Verifique os dados do cartão.');
      }
    } catch (err: any) {
      console.error('Card error:', err);
      toast.error('Erro ao processar pagamento. Verifique os dados.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinalize = () => {
    if (paymentMethod === 'pix') {
      handlePixPayment();
    } else {
      setPaymentStep('card_form');
    }
  };

  const copyPixCode = () => {
    if (pixData?.qrCodeText) {
      navigator.clipboard.writeText(pixData.qrCodeText);
      setPixCopied(true);
      toast.success('Código PIX copiado!');
      setTimeout(() => setPixCopied(false), 3000);
    }
  };

  if (items.length === 0 && paymentStep !== 'success') return null;

  // Login required screen
  if (!authLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="text-primary" size={40} />
            </div>
            <h1 className="font-serif text-3xl font-bold mb-4">Faça login para continuar</h1>
            <p className="text-muted-foreground mb-6">
              Para finalizar sua compra, é necessário estar logado na sua conta.
            </p>
            <div className="flex flex-col gap-3">
              <Button onClick={() => setIsAuthModalOpen(true)} className="gap-2">
                <User size={18} />
                Entrar / Cadastrar
              </Button>
              <Button variant="outline" onClick={() => navigate('/')} className="gap-2">
                <ArrowLeft size={18} />
                Voltar para a loja
              </Button>
            </div>
          </div>
        </main>
        <Footer />
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </div>
    );
  }

  // Success screen
  if (paymentStep === 'success') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-green-600" size={40} />
            </div>
            <h1 className="font-serif text-3xl font-bold mb-4">Pagamento Confirmado!</h1>
            <p className="text-muted-foreground mb-6">
              Seu pedido foi recebido e está sendo preparado com muito carinho. 💐
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              Você receberá atualizações por email em {customerData.email}
            </p>
            <Button onClick={() => navigate('/')} className="gap-2">
              Voltar para a loja
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Voltar para a loja
        </button>

        <h1 className="font-serif text-3xl font-bold mb-8">Finalizar Compra</h1>

        {/* Progress Steps */}
        <div className="flex justify-between mb-8 relative">
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-border -z-10" />
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isActive ? 'bg-primary text-primary-foreground' :
                    isCompleted ? 'bg-primary/80 text-primary-foreground' :
                    'bg-muted text-muted-foreground'
                  }`}
                >
                  {isCompleted ? <Check size={20} /> : <Icon size={20} />}
                </div>
                <span className={`text-sm mt-2 hidden sm:block ${isActive ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                  {step.name}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-2xl p-6 shadow-sm">
              {/* Step 1: Customer Data */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <User className="text-primary" size={24} />
                    Seus Dados
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Nome Completo *</Label>
                      <Input
                        id="name"
                        value={customerData.name}
                        onChange={(e) => setCustomerData({...customerData, name: e.target.value})}
                        className={errors.name ? 'border-destructive' : ''}
                        placeholder="Digite seu nome completo"
                      />
                      {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerData.email}
                        onChange={(e) => setCustomerData({...customerData, email: e.target.value})}
                        className={errors.email ? 'border-destructive' : ''}
                        placeholder="seu@email.com"
                      />
                      {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
                    </div>
                    <div>
                      <Label htmlFor="phone">Telefone *</Label>
                      <Input
                        id="phone"
                        value={customerData.phone}
                        onChange={(e) => setCustomerData({...customerData, phone: formatPhone(e.target.value)})}
                        className={errors.phone ? 'border-destructive' : ''}
                        placeholder="(00) 00000-0000"
                        maxLength={15}
                      />
                      {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Delivery */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Truck className="text-primary" size={24} />
                    Entrega
                  </h2>

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setDeliveryData({...deliveryData, type: 'delivery'})}
                      className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        deliveryData.type === 'delivery'
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-muted/50 hover:border-primary/50'
                      }`}
                    >
                      <Truck size={20} />
                      <span className="font-medium">Entrega</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryData({...deliveryData, type: 'pickup'})}
                      className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        deliveryData.type === 'pickup'
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-muted/50 hover:border-primary/50'
                      }`}
                    >
                      <Store size={20} />
                      <span className="font-medium">Retirar no local</span>
                    </button>
                  </div>

                  {deliveryData.type === 'delivery' ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="recipientName">Nome do Destinatário *</Label>
                        <Input
                          id="recipientName"
                          value={deliveryData.recipientName}
                          onChange={(e) => setDeliveryData({...deliveryData, recipientName: e.target.value})}
                          className={errors.recipientName ? 'border-destructive' : ''}
                          placeholder="Nome de quem vai receber"
                        />
                        {errors.recipientName && <p className="text-sm text-destructive mt-1">{errors.recipientName}</p>}
                      </div>
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <Label htmlFor="address">Endereço *</Label>
                          <Input
                            id="address"
                            value={deliveryData.address}
                            onChange={(e) => { setDeliveryData({...deliveryData, address: e.target.value}); setShippingCalc(null); }}
                            className={errors.address ? 'border-destructive' : ''}
                            placeholder="Rua, Avenida..."
                          />
                          {errors.address && <p className="text-sm text-destructive mt-1">{errors.address}</p>}
                        </div>
                        <div>
                          <Label htmlFor="number">Número *</Label>
                          <Input
                            id="number"
                            value={deliveryData.number}
                            onChange={(e) => setDeliveryData({...deliveryData, number: e.target.value})}
                            className={errors.number ? 'border-destructive' : ''}
                            placeholder="Nº"
                          />
                          {errors.number && <p className="text-sm text-destructive mt-1">{errors.number}</p>}
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="cep">CEP *</Label>
                          <Input
                            id="cep"
                            value={deliveryData.cep}
                            onChange={(e) => setDeliveryData({...deliveryData, cep: formatCep(e.target.value)})}
                            className={errors.cep ? 'border-destructive' : ''}
                            placeholder="00000-000"
                            maxLength={9}
                          />
                          {errors.cep && <p className="text-sm text-destructive mt-1">{errors.cep}</p>}
                        </div>
                        <div>
                          <Label htmlFor="neighborhood">Bairro *</Label>
                          <Input
                            id="neighborhood"
                            value={deliveryData.neighborhood}
                            onChange={(e) => setDeliveryData({...deliveryData, neighborhood: e.target.value})}
                            className={errors.neighborhood ? 'border-destructive' : ''}
                            placeholder="Bairro"
                          />
                          {errors.neighborhood && <p className="text-sm text-destructive mt-1">{errors.neighborhood}</p>}
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="city">Cidade *</Label>
                        <Input
                          id="city"
                          value={deliveryData.city}
                          onChange={(e) => setDeliveryData({...deliveryData, city: e.target.value})}
                          className={errors.city ? 'border-destructive' : ''}
                          placeholder="Cidade"
                        />
                        {errors.city && <p className="text-sm text-destructive mt-1">{errors.city}</p>}
                      </div>

                      {/* Calculate Shipping Button */}
                      <div className="space-y-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleCalculateShipping}
                          disabled={isCalculatingShipping || !deliveryData.address.trim() || !deliveryData.city.trim()}
                          className="w-full gap-2"
                        >
                          {isCalculatingShipping ? (
                            <>
                              <Loader2 className="animate-spin" size={16} />
                              Calculando frete...
                            </>
                          ) : (
                            <>
                              <Truck size={16} />
                              Calcular Frete
                            </>
                          )}
                        </Button>

                        {shippingError && (
                          <p className="text-sm text-destructive">{shippingError}</p>
                        )}
                        {errors.shipping && (
                          <p className="text-sm text-destructive">{errors.shipping}</p>
                        )}

                        {shippingCalc && (
                          <div className="bg-primary/10 rounded-xl p-4 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium flex items-center gap-2">
                                <MapPin size={16} className="text-primary" />
                                Frete ({shippingCalc.regionName})
                              </span>
                              <span className="font-bold text-primary">{formatPrice(shippingCalc.price)}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Prazo estimado: {shippingCalc.estimatedDays}
                            </p>
                          </div>
                        )}
                      </div>
                      <div>
                        <Label>Tipo de Endereço *</Label>
                        <RadioGroup 
                          value={deliveryData.addressType} 
                          onValueChange={(value: 'residential' | 'commercial') => setDeliveryData({...deliveryData, addressType: value})}
                          className="flex gap-4 mt-2"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="residential" id="residential" />
                            <Label htmlFor="residential" className="cursor-pointer">Residencial</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="commercial" id="commercial" />
                            <Label htmlFor="commercial" className="cursor-pointer">Comercial</Label>
                          </div>
                        </RadioGroup>
                      </div>

                      {/* Delivery Time Slot */}
                      <div>
                        <Label className="flex items-center gap-2">
                          <Clock size={16} className="text-primary" />
                          Horário de Entrega *
                        </Label>
                        <div className="space-y-3 mt-2">
                          {availableTimeSlots.map((slot) => (
                            <button
                              key={slot.id}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setDeliveryData({...deliveryData, deliveryTimeSlot: slot.id})}
                              className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                                !slot.available
                                  ? 'border-border bg-muted/30 opacity-50 cursor-not-allowed'
                                  : deliveryData.deliveryTimeSlot === slot.id
                                    ? 'border-primary bg-primary/10 text-primary'
                                    : 'border-border hover:border-primary/50'
                              }`}
                            >
                              <Clock size={18} />
                              <div className="flex-1">
                                <span className="font-medium">{slot.label}</span>
                                {!slot.available && (
                                  <p className="text-xs text-muted-foreground mt-0.5">Indisponível - horário já passou</p>
                                )}
                              </div>
                            </button>
                          ))}

                          <button
                            type="button"
                            onClick={() => setDeliveryData({...deliveryData, deliveryTimeSlot: 'schedule'})}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                              deliveryData.deliveryTimeSlot === 'schedule'
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <CalendarDays size={18} />
                            <div className="flex-1">
                              <span className="font-medium">Agendar para outro dia</span>
                              <p className="text-xs text-muted-foreground mt-0.5">Entre em contato para agendar a melhor data</p>
                            </div>
                          </button>
                        </div>

                        {deliveryData.deliveryTimeSlot === 'schedule' && (
                          <div className="bg-secondary/50 rounded-xl p-4 mt-3">
                            <p className="text-sm text-muted-foreground">
                              📅 Nos detalhes do pedido, informe a data desejada. Após finalizar, entre em contato pelo WhatsApp para confirmar o agendamento.
                            </p>
                          </div>
                        )}

                        {errors.deliveryTimeSlot && <p className="text-sm text-destructive mt-1">{errors.deliveryTimeSlot}</p>}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="pickupPersonName">Nome de quem vai retirar *</Label>
                        <Input
                          id="pickupPersonName"
                          value={deliveryData.pickupPersonName}
                          onChange={(e) => setDeliveryData({...deliveryData, pickupPersonName: e.target.value})}
                          className={errors.pickupPersonName ? 'border-destructive' : ''}
                          placeholder="Nome completo"
                        />
                        {errors.pickupPersonName && <p className="text-sm text-destructive mt-1">{errors.pickupPersonName}</p>}
                      </div>
                      <div className="bg-secondary/50 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <MapPin className="text-primary mt-0.5 shrink-0" size={20} />
                          <div>
                            <p className="font-medium">Endereço para retirada</p>
                            <p className="text-muted-foreground text-sm mt-1">
                              Rua Benedito Valadares Ribeiro, 413 - Vila Nova Cumbica - Guarulhos/SP
                            </p>
                            <p className="text-primary font-medium text-sm mt-2">Frete Grátis!</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Extras */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Gift className="text-primary" size={24} />
                    Adicionais (Opcional)
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Obs: A escolha do tema do cartão e da placa temática fica a critério do cliente. 
                    Já a decoração externa e as mensagens aplicadas são enviadas de forma sortida, conforme disponibilidade do estoque.
                  </p>
                  
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-medium mb-3">Cartões com Mensagens Prontas</h3>
                      <div className="space-y-3">
                        {checkoutExtras.filter(e => e.category === 'cartao').map((extra) => (
                          <label
                            key={extra.id}
                            className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                              selectedExtras.includes(extra.id)
                                ? 'border-primary bg-primary/10'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={selectedExtras.includes(extra.id)}
                                onCheckedChange={() => toggleExtra(extra.id)}
                              />
                              <span className="text-sm">{extra.name}</span>
                            </div>
                            <span className="font-medium text-primary">{formatPrice(extra.price)}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-3">Placas Temáticas</h3>
                      <div className="space-y-3">
                        {checkoutExtras.filter(e => e.category === 'placa').map((extra) => (
                          <label
                            key={extra.id}
                            className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                              selectedExtras.includes(extra.id)
                                ? 'border-primary bg-primary/10'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={selectedExtras.includes(extra.id)}
                                onCheckedChange={() => toggleExtra(extra.id)}
                              />
                              <span className="text-sm">{extra.name}</span>
                            </div>
                            <span className="font-medium text-primary">{formatPrice(extra.price)}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Custom Card */}
                    <div>
                      <h3 className="font-medium mb-3">Cartão Personalizado</h3>
                      <div className="space-y-3">
                        {checkoutExtras.filter(e => e.category === 'cartao_personalizado').map((extra) => (
                          <div key={extra.id}>
                            <label
                              className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                selectedExtras.includes(extra.id)
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border hover:border-primary/50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <Checkbox
                                  checked={selectedExtras.includes(extra.id)}
                                  onCheckedChange={() => {
                                    toggleExtra(extra.id);
                                    if (selectedExtras.includes(extra.id)) {
                                      setCustomCardMessage('');
                                    }
                                  }}
                                />
                                <span className="text-sm">{extra.name}</span>
                              </div>
                              <span className="font-medium text-primary">{formatPrice(extra.price)}</span>
                            </label>
                            {selectedExtras.includes(extra.id) && (
                              <div className="mt-3 pl-2">
                                <Label htmlFor="customCardMessage" className="text-sm">
                                  Escreva sua mensagem (máximo 400 caracteres)
                                </Label>
                                <Textarea
                                  id="customCardMessage"
                                  value={customCardMessage}
                                  onChange={(e) => setCustomCardMessage(e.target.value.slice(0, 400))}
                                  placeholder="Digite aqui a mensagem que deseja no seu cartão..."
                                  maxLength={400}
                                  className="mt-1"
                                  rows={4}
                                />
                                <p className="text-xs text-muted-foreground mt-1 text-right">
                                  {customCardMessage.length}/400 caracteres
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Payment */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <CreditCard className="text-primary" size={24} />
                    Forma de Pagamento
                  </h2>

                  {paymentStep === 'select' && (
                    <RadioGroup 
                      value={paymentMethod} 
                      onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}
                      className="space-y-3"
                    >
                      <label
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          paymentMethod === 'pix'
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <RadioGroupItem value="pix" id="pix" />
                        <div className="flex-1">
                          <p className="font-medium">PIX</p>
                          <p className="text-sm text-muted-foreground">Pagamento instantâneo via QR Code</p>
                        </div>
                      </label>
                      <label
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          paymentMethod === 'card'
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <RadioGroupItem value="card" id="card" />
                        <div className="flex-1">
                          <p className="font-medium">Cartão de Crédito</p>
                          <p className="text-sm text-muted-foreground">Pagamento seguro via PagBank</p>
                        </div>
                      </label>
                    </RadioGroup>
                  )}

                  {/* PIX Waiting */}
                  {paymentStep === 'pix_waiting' && pixData && (
                    <div className="space-y-6 text-center">
                      <div className="bg-muted/50 rounded-2xl p-6">
                        <h3 className="font-semibold text-lg mb-4">Escaneie o QR Code para pagar</h3>
                        {pixData.qrCodeImage && (
                          <div className="flex justify-center mb-4">
                            <img 
                              src={pixData.qrCodeImage} 
                              alt="QR Code PIX" 
                              className="w-56 h-56 rounded-lg"
                            />
                          </div>
                        )}
                        <p className="text-sm text-muted-foreground mb-4">
                          Ou copie o código PIX abaixo:
                        </p>
                        <div className="flex gap-2 max-w-md mx-auto">
                          <Input 
                            value={pixData.qrCodeText} 
                            readOnly 
                            className="text-xs font-mono"
                          />
                          <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={copyPixCode}
                            className="shrink-0"
                          >
                            {pixCopied ? <Check size={16} /> : <Copy size={16} />}
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="animate-spin" size={18} />
                        <span className="text-sm">Aguardando confirmação do pagamento...</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        O QR Code expira em 30 minutos. A página será atualizada automaticamente após o pagamento.
                      </p>
                    </div>
                  )}

                  {/* Card Form */}
                  {paymentStep === 'card_form' && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="cardNumber">Número do Cartão *</Label>
                        <Input
                          id="cardNumber"
                          value={cardData.number}
                          onChange={(e) => setCardData({...cardData, number: formatCardNumber(e.target.value)})}
                          className={errors.cardNumber ? 'border-destructive' : ''}
                          placeholder="0000 0000 0000 0000"
                          maxLength={19}
                        />
                        {errors.cardNumber && <p className="text-sm text-destructive mt-1">{errors.cardNumber}</p>}
                      </div>
                      <div>
                        <Label htmlFor="cardHolder">Nome do Titular *</Label>
                        <Input
                          id="cardHolder"
                          value={cardData.holderName}
                          onChange={(e) => setCardData({...cardData, holderName: e.target.value.toUpperCase()})}
                          className={errors.cardHolder ? 'border-destructive' : ''}
                          placeholder="NOME COMO NO CARTÃO"
                        />
                        {errors.cardHolder && <p className="text-sm text-destructive mt-1">{errors.cardHolder}</p>}
                      </div>
                      <div>
                        <Label htmlFor="cardCpf">CPF do Titular *</Label>
                        <Input
                          id="cardCpf"
                          value={cardData.holderCpf}
                          onChange={(e) => setCardData({...cardData, holderCpf: formatCpf(e.target.value)})}
                          className={errors.cardCpf ? 'border-destructive' : ''}
                          placeholder="000.000.000-00"
                          maxLength={14}
                        />
                        {errors.cardCpf && <p className="text-sm text-destructive mt-1">{errors.cardCpf}</p>}
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="expMonth">Mês *</Label>
                          <Input
                            id="expMonth"
                            value={cardData.expMonth}
                            onChange={(e) => setCardData({...cardData, expMonth: e.target.value.replace(/\D/g, '').slice(0, 2)})}
                            className={errors.cardExp ? 'border-destructive' : ''}
                            placeholder="MM"
                            maxLength={2}
                          />
                        </div>
                        <div>
                          <Label htmlFor="expYear">Ano *</Label>
                          <Input
                            id="expYear"
                            value={cardData.expYear}
                            onChange={(e) => setCardData({...cardData, expYear: e.target.value.replace(/\D/g, '').slice(0, 4)})}
                            className={errors.cardExp ? 'border-destructive' : ''}
                            placeholder="AAAA"
                            maxLength={4}
                          />
                        </div>
                        <div>
                          <Label htmlFor="cvv">CVV *</Label>
                          <Input
                            id="cvv"
                            value={cardData.cvv}
                            onChange={(e) => setCardData({...cardData, cvv: e.target.value.replace(/\D/g, '').slice(0, 4)})}
                            className={errors.cardCvv ? 'border-destructive' : ''}
                            placeholder="000"
                            maxLength={4}
                          />
                        </div>
                      </div>
                      {errors.cardExp && <p className="text-sm text-destructive">{errors.cardExp}</p>}

                      <Button 
                        onClick={handleCardPayment} 
                        disabled={isProcessing} 
                        className="w-full gap-2 mt-4"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="animate-spin" size={18} />
                            Processando...
                          </>
                        ) : (
                          <>
                            <CreditCard size={18} />
                            Pagar {formatPrice(finalTotal)}
                          </>
                        )}
                      </Button>
                      <p className="text-xs text-muted-foreground text-center">
                        🔒 Pagamento processado com segurança pelo PagBank
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t border-border">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1 && paymentStep === 'select'}
                  className="gap-2"
                >
                  <ArrowLeft size={18} />
                  Voltar
                </Button>
                {currentStep < 4 ? (
                  <Button onClick={handleNext} className="gap-2">
                    Avançar
                    <ArrowRight size={18} />
                  </Button>
                ) : paymentStep === 'select' ? (
                  <Button onClick={handleFinalize} disabled={isProcessing} className="gap-2">
                    {isProcessing ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Processando...
                      </>
                    ) : paymentMethod === 'pix' ? (
                      <>
                        Gerar PIX
                        <ArrowRight size={18} />
                      </>
                    ) : (
                      <>
                        Preencher Cartão
                        <ArrowRight size={18} />
                      </>
                    )}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl p-6 shadow-sm sticky top-4">
              <h3 className="font-semibold text-lg mb-4">Resumo do Pedido</h3>
              
              <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity}x {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-4 border-t border-border">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {extrasTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Adicionais</span>
                    <span>{formatPrice(extrasTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Frete</span>
                  <span className={deliveryData.type === 'pickup' ? 'text-primary font-medium' : ''}>
                    {deliveryData.type === 'pickup' ? 'Grátis' : (shippingCalc ? formatPrice(shippingCalc.price) : 'A calcular')}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border">
                  <span className="font-medium">Total</span>
                  <span className="text-xl font-bold text-primary">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
