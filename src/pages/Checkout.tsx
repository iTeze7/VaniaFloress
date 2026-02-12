import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, User, Truck, Gift, CreditCard, Check, Store, MapPin, MessageCircle, Clock, CalendarDays } from 'lucide-react';
import { useCartContext } from '@/contexts/CartContext';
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

type PaymentMethod = 'card' | 'pix';

const getAvailableTimeSlots = () => {
  const now = new Date();
  const day = now.getDay(); // 0=Sunday, 6=Saturday
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentMinutes = hours * 60 + minutes;
  const bufferMinutes = 90; // 1h30min para preparar

  const slots: { id: 'morning' | 'afternoon' | 'saturday'; label: string; available: boolean; isNextDay?: boolean }[] = [];

  // Try today's slots first
  let hasTodaySlot = false;

  if (day === 6) {
    // Saturday - only 10h-14h
    const saturdayEnd = 14 * 60;
    const available = currentMinutes + bufferMinutes < saturdayEnd;
    if (available) hasTodaySlot = true;
    slots.push({
      id: 'saturday',
      label: 'Hoje - Horário comercial (10h às 14h)',
      available,
    });
  } else if (day >= 1 && day <= 5) {
    // Weekdays Mon-Fri
    const morningEnd = 13 * 60;
    const afternoonEnd = 18 * 60;
    const morningAvail = currentMinutes + bufferMinutes < morningEnd;
    const afternoonAvail = currentMinutes + bufferMinutes < afternoonEnd;
    if (morningAvail || afternoonAvail) hasTodaySlot = true;
    slots.push({
      id: 'morning',
      label: 'Hoje - Manhã (9h às 13h)',
      available: morningAvail,
    });
    slots.push({
      id: 'afternoon',
      label: 'Hoje - Tarde (14h às 18h)',
      available: afternoonAvail,
    });
  }
  // Sunday (day === 0) - no today slots

  // If no slots available today, show next business day slots
  if (!hasTodaySlot) {
    const nextDay = (day + 1) % 7;
    if (nextDay === 6) {
      // Next day is Saturday
      slots.length = 0;
      slots.push({
        id: 'saturday',
        label: 'Amanhã (Sábado) - Horário comercial (10h às 14h)',
        available: true,
        isNextDay: true,
      });
    } else if (nextDay === 0) {
      // Next day is Sunday, show Monday
      slots.length = 0;
      slots.push({
        id: 'morning',
        label: 'Segunda-feira - Manhã (9h às 13h)',
        available: true,
        isNextDay: true,
      });
      slots.push({
        id: 'afternoon',
        label: 'Segunda-feira - Tarde (14h às 18h)',
        available: true,
        isNextDay: true,
      });
    } else {
      // Next day is a weekday
      const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
      slots.length = 0;
      slots.push({
        id: 'morning',
        label: `Amanhã (${dayNames[nextDay]}) - Manhã (9h às 13h)`,
        available: true,
        isNextDay: true,
      });
      slots.push({
        id: 'afternoon',
        label: `Amanhã (${dayNames[nextDay]}) - Tarde (14h às 18h)`,
        available: true,
        isNextDay: true,
      });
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
  const { items, subtotal, shipping, total } = useCartContext();
  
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

  const availableTimeSlots = useMemo(() => getAvailableTimeSlots(), []);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/');
    }
  }, [items, navigate]);

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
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
    } else {
      if (!deliveryData.pickupPersonName.trim()) newErrors.pickupPersonName = 'Nome de quem vai retirar é obrigatório';
    }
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

  const finalTotal = (deliveryData.type === 'pickup' ? subtotal : total) + extrasTotal;

  const generateWhatsAppMessage = () => {
    let message = '🌸 *PEDIDO VÂNIA FLORES*\n\n';
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    message += '*DADOS DO CLIENTE:*\n';
    message += `Nome: ${customerData.name}\n`;
    message += `Email: ${customerData.email}\n`;
    message += `Telefone: ${customerData.phone}\n\n`;
    
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    if (deliveryData.type === 'delivery') {
      message += '*DADOS DE ENTREGA:*\n';
      message += `Destinatário: ${deliveryData.recipientName}\n`;
      message += `Endereço: ${deliveryData.address}, ${deliveryData.number}\n`;
      message += `Bairro: ${deliveryData.neighborhood}\n`;
      message += `Cidade: ${deliveryData.city}\n`;
      message += `CEP: ${deliveryData.cep}\n`;
      message += `Tipo: ${deliveryData.addressType === 'residential' ? 'Residencial' : 'Comercial'}\n`;
      if (deliveryData.deliveryTimeSlot === 'schedule') {
        message += `Horário: Agendamento para outro dia (cliente entrará em contato)\n\n`;
      } else {
        const slotLabel = deliveryData.deliveryTimeSlot === 'morning' ? 'Manhã (9h às 13h)' :
          deliveryData.deliveryTimeSlot === 'afternoon' ? 'Tarde (14h às 18h)' :
          deliveryData.deliveryTimeSlot === 'saturday' ? 'Sábado (10h às 14h)' : '';
        message += `Horário de entrega: ${slotLabel}\n\n`;
      }
    } else {
      message += '*RETIRADA NO LOCAL:*\n';
      message += `Nome de quem vai retirar: ${deliveryData.pickupPersonName}\n`;
      message += 'Endereço: Rua Benedito Valadares Ribeiro, 413 - Vila Nova Cumbica - Guarulhos\n\n';
    }
    
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    message += '*PRODUTOS:*\n\n';
    items.forEach((item, index) => {
      message += `${index + 1}. ${item.name}\n`;
      message += `   Qtd: ${item.quantity} x ${formatPrice(item.price)}\n`;
      message += `   Subtotal: ${formatPrice(item.price * item.quantity)}\n\n`;
    });

    if (selectedExtras.length > 0 || customCardMessage) {
      message += '━━━━━━━━━━━━━━━━━━━━\n';
      message += '*ADICIONAIS:*\n';
      selectedExtras.forEach(id => {
        const extra = checkoutExtras.find(e => e.id === id);
        if (extra) {
          message += `• ${extra.name} - ${formatPrice(extra.price)}\n`;
          if (id === 'cartao-personalizado' && customCardMessage) {
            message += `  📝 Mensagem: "${customCardMessage}"\n`;
          }
        }
      });
      message += '\n';
    }
    
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    message += `*Subtotal Produtos:* ${formatPrice(subtotal)}\n`;
    if (extrasTotal > 0) {
      message += `*Adicionais:* ${formatPrice(extrasTotal)}\n`;
    }
    if (deliveryData.type === 'pickup') {
      message += `*Entrega:* Retirada no local (GRÁTIS)\n`;
    } else if (shipping) {
      message += `*Frete (${shipping.regionName}):* ${formatPrice(shipping.price)}\n`;
    }
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    message += `*💰 TOTAL: ${formatPrice(finalTotal)}*\n\n`;
    message += '━━━━━━━━━━━━━━━━━━━━\n';
    message += `*Forma de Pagamento:* ${paymentMethod === 'pix' ? 'PIX' : 'Cartão'}\n\n`;
    message += 'Olá! Gostaria de finalizar este pedido.\n';
    message += 'Por favor, me envie o link de pagamento. 💐';
    
    return encodeURIComponent(message);
  };

  const handleFinalize = async () => {
    try {
      // Save order to database
      const shippingPrice = deliveryData.type === 'pickup' ? 0 : (shipping?.price || 0);
      const notesArr: string[] = [];
      if (deliveryData.deliveryTimeSlot) {
        const slotLabel = deliveryData.deliveryTimeSlot === 'morning' ? 'Manhã (9h às 13h)' :
          deliveryData.deliveryTimeSlot === 'afternoon' ? 'Tarde (14h às 18h)' :
          deliveryData.deliveryTimeSlot === 'saturday' ? 'Sábado (10h às 14h)' :
          deliveryData.deliveryTimeSlot === 'schedule' ? 'Agendamento para outro dia' : '';
        if (slotLabel) notesArr.push(`Horário: ${slotLabel}`);
      }
      if (customCardMessage) {
        notesArr.push(`Cartão personalizado: "${customCardMessage}"`);
      }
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
          shipping_price: shippingPrice,
          subtotal: subtotal + extrasTotal,
          total: finalTotal,
          status: 'preparing',
          payment_method: paymentMethod === 'pix' ? 'PIX' : 'Cartão',
          notes: notesArr.length > 0 ? notesArr.join(' | ') : null,
        })
        .select('id')
        .single();

      if (orderError) {
        if (import.meta.env.DEV) console.error('Order save error:', orderError);
      } else if (order) {
        // Save order items
        const orderItems = items.map(item => ({
          order_id: order.id,
          product_id: item.id,
          product_name: item.name,
          product_price: item.price,
          quantity: item.quantity,
          total: item.price * item.quantity,
        }));
        await supabase.from('order_items').insert(orderItems);

        // Decrement stock for each item using database function
        for (const item of items) {
          await (supabase.rpc as any)('decrement_stock', {
            p_product_id: item.id,
            p_quantity: item.quantity,
          });
        }
      }
    } catch (err) {
      if (import.meta.env.DEV) console.error('Error saving order:', err);
    }

    // Always open WhatsApp regardless of DB save result
    const message = generateWhatsAppMessage();
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
  };

  if (items.length === 0) return null;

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

                  {/* Delivery Type Toggle */}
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
                            onChange={(e) => setDeliveryData({...deliveryData, address: e.target.value})}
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

                          {/* Schedule for another day */}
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
                        <p className="text-sm text-muted-foreground">Pagamento instantâneo</p>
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
                        <p className="font-medium">Cartão de Crédito/Débito</p>
                        <p className="text-sm text-muted-foreground">Via link de pagamento PagBank</p>
                      </div>
                    </label>
                  </RadioGroup>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t border-border">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1}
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
                ) : (
                  <Button onClick={handleFinalize} className="gap-2 bg-green-600 hover:bg-green-700">
                    <MessageCircle size={18} />
                    Finalizar no WhatsApp
                  </Button>
                )}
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
                    {deliveryData.type === 'pickup' ? 'Grátis' : (shipping ? formatPrice(shipping.price) : '-')}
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
