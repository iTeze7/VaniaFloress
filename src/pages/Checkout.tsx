import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, User, Truck, Gift, CreditCard, Check, Store, MapPin, MessageCircle, Clock, CalendarDays, Loader2, Copy, CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useCartContext } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import AuthModal from '@/components/AuthModal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { checkoutExtras } from '@/data/checkoutExtras';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { money } from '@/lib/cartInventory';
import { buildPixPayload } from '@/lib/pix';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

const CHECKOUT_SEO = (
  <SEO
    title="Checkout — Finalize seu Pedido | Vânia Flores"
    description="Conclua seu pedido na Vânia Flores: cálculo de frete, agendamento de entrega e pagamento via PIX ou cartão."
    path="/checkout"
  />
);

const WHATSAPP_NUMBER = '5511974778870';
const PIX_KEY = '34c4e487-ed41-4a2f-bd5c-f0b3c2cbf86e';
const PIX_HOLDER_NAME = 'Vania Aparecida Da Silva';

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
  pickupTimeSlot: 'morning' | 'afternoon' | 'saturday' | 'schedule' | '';
}

type PaymentMethod = 'card' | 'pix';

const MERCADO_PAGO_PUBLIC_KEY = 'APP_USR-d8538a12-bc2e-40ab-8aa1-86f316ba1b4e';

interface ScheduleOverride {
  date: string;
  morning_enabled: boolean;
  afternoon_enabled: boolean;
  special_enabled: boolean;
}

const formatDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Constrói slots a partir de uma regra personalizada do admin.
// Slots: morning (9-13), afternoon (14-18), special (id 'saturday', 9-14)
const buildSlotsFromOverride = (
  override: ScheduleOverride,
  isToday: boolean,
  currentMinutes: number,
  bufferMinutes: number,
  prefix: string
): { id: 'morning' | 'afternoon' | 'saturday'; label: string; available: boolean; isNextDay?: boolean }[] => {
  const result: { id: 'morning' | 'afternoon' | 'saturday'; label: string; available: boolean; isNextDay?: boolean }[] = [];
  const checkAvail = (endMin: number) =>
    !isToday || currentMinutes + bufferMinutes < endMin;

  if (override.morning_enabled) {
    result.push({
      id: 'morning',
      label: `${prefix} - Manhã (9h às 13h)`,
      available: checkAvail(13 * 60),
      isNextDay: !isToday,
    });
  }
  if (override.afternoon_enabled) {
    result.push({
      id: 'afternoon',
      label: `${prefix} - Tarde (14h às 18h)`,
      available: checkAvail(18 * 60),
      isNextDay: !isToday,
    });
  }
  if (override.special_enabled) {
    result.push({
      id: 'saturday',
      label: `${prefix} - Horário especial (9h às 14h)`,
      available: checkAvail(14 * 60),
      isNextDay: !isToday,
    });
  }
  return result;
};

const getAvailableTimeSlots = (overrides: Map<string, ScheduleOverride> = new Map()) => {
  const now = new Date();
  const day = now.getDay();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentMinutes = hours * 60 + minutes;
  const bufferMinutes = 90;

  // Horários especiais para o fim de semana 07-08/03/2026
  const dateStr = formatDate(now);
  const isSpecialSaturday = dateStr === '2026-03-07';
  const isSpecialSunday = dateStr === '2026-03-08' || dateStr === '2026-04-05';
  const isSundayMarch9 = dateStr === '2026-03-09';
  const isSaturdayMay9 = dateStr === '2026-05-09';
  const isSundayMay10 = dateStr === '2026-05-10';

  // Datas bloqueadas para entrega
  const BLOCKED_DELIVERY_DATES = ['2026-04-21'];

  // Encontra próximo dia disponível (pula bloqueios, domingos sem override e overrides 100% bloqueados)
  const getNextAvailableDay = (fromDate: Date): Date => {
    const next = new Date(fromDate);
    next.setDate(next.getDate() + 1);
    let safety = 0;
    while (safety++ < 30) {
      const k = formatDate(next);
      if (BLOCKED_DELIVERY_DATES.includes(k)) {
        next.setDate(next.getDate() + 1);
        continue;
      }
      const ov = overrides.get(k);
      if (ov && !ov.morning_enabled && !ov.afternoon_enabled && !ov.special_enabled) {
        next.setDate(next.getDate() + 1);
        continue;
      }
      // Domingo sem override = fechado
      if (next.getDay() === 0 && !ov) {
        next.setDate(next.getDate() + 1);
        continue;
      }
      break;
    }
    return next;
  };

  const slots: { id: 'morning' | 'afternoon' | 'saturday'; label: string; available: boolean; isNextDay?: boolean }[] = [];

  let hasTodaySlot = false;
  const isTodayBlocked = BLOCKED_DELIVERY_DATES.includes(dateStr);
  const todayOverride = overrides.get(dateStr);

  if (isTodayBlocked) {
    // pula direto para próximo dia disponível
  } else if (todayOverride) {
    // Regra personalizada do admin tem prioridade total
    const built = buildSlotsFromOverride(todayOverride, true, currentMinutes, bufferMinutes, 'Hoje');
    built.forEach(s => { if (s.available) hasTodaySlot = true; slots.push(s); });
  } else if (isSpecialSaturday) {
    const saturdayEnd = 16 * 60;
    const available = currentMinutes + bufferMinutes < saturdayEnd;
    if (available) hasTodaySlot = true;
    slots.push({ id: 'saturday', label: 'Hoje (Sábado) - Horário especial (10h às 16h)', available });
  } else if (isSpecialSunday) {
    const sundayEnd = 13 * 60;
    const available = currentMinutes + bufferMinutes < sundayEnd;
    if (available) hasTodaySlot = true;
    slots.push({ id: 'saturday', label: 'Hoje (Domingo) - Horário especial (9h às 13h)', available });
  } else if (isSundayMarch9) {
    const afternoonEnd = 18 * 60;
    const afternoonAvail = currentMinutes + bufferMinutes < afternoonEnd;
    if (afternoonAvail) hasTodaySlot = true;
    slots.push({ id: 'morning', label: 'Hoje - Manhã (9h às 13h)', available: false });
    slots.push({ id: 'afternoon', label: 'Hoje - Tarde (14h às 18h)', available: afternoonAvail });
  } else if (isSundayMay10) {
    const sundayEnd = 14 * 60;
    const available = currentMinutes + bufferMinutes < sundayEnd;
    if (available) hasTodaySlot = true;
    slots.push({ id: 'saturday', label: 'Hoje (Domingo) - Horário especial (8h às 14h)', available });
  } else if (isSaturdayMay9) {
    const morningEnd = 13 * 60;
    const afternoonEnd = 18 * 60;
    const morningAvail = currentMinutes + bufferMinutes < morningEnd;
    const afternoonAvail = currentMinutes + bufferMinutes < afternoonEnd;
    if (morningAvail || afternoonAvail) hasTodaySlot = true;
    slots.push({ id: 'morning', label: 'Hoje (Sábado) - Manhã (9h às 13h)', available: morningAvail });
    slots.push({ id: 'afternoon', label: 'Hoje (Sábado) - Tarde (14h às 18h)', available: afternoonAvail });
  } else if (day === 0) {
    // Domingo: fechado por padrão (admin pode liberar via override)
  } else if (day === 6) {
    // Sábado padrão: apenas horário especial 9h às 14h
    const saturdayEnd = 14 * 60;
    const available = currentMinutes + bufferMinutes < saturdayEnd;
    if (available) hasTodaySlot = true;
    slots.push({ id: 'saturday', label: 'Hoje (Sábado) - Horário especial (9h às 14h)', available });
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
    const nextDate = getNextAvailableDay(now);
    const nextDay = nextDate.getDay();
    const nextDateStr = formatDate(nextDate);
    const isNextSpecialSunday = nextDateStr === '2026-03-08';
    const isNextSaturdayMay9 = nextDateStr === '2026-05-09';
    const isNextSundayMay10 = nextDateStr === '2026-05-10';
    const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

    const tomorrowDate = new Date(now);
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const isNextActuallyTomorrow = formatDate(tomorrowDate) === nextDateStr;
    const dayPrefix = isNextActuallyTomorrow
      ? `Amanhã (${dayNames[nextDay]})`
      : `${dayNames[nextDay]} (${String(nextDate.getDate()).padStart(2, '0')}/${String(nextDate.getMonth() + 1).padStart(2, '0')})`;

    slots.length = 0;

    const nextOverride = overrides.get(nextDateStr);
    if (nextOverride) {
      // Regra personalizada do admin
      slots.push(...buildSlotsFromOverride(nextOverride, false, 0, 0, dayPrefix));
    } else if (isNextSundayMay10) {
      slots.push({ id: 'saturday', label: `${dayPrefix} - Horário especial (8h às 14h)`, available: true, isNextDay: true });
    } else if (isNextSpecialSunday) {
      slots.push({ id: 'saturday', label: `${dayPrefix} - Horário especial (10h às 14h)`, available: true, isNextDay: true });
    } else if (isNextSaturdayMay9) {
      slots.push({ id: 'morning', label: `${dayPrefix} - Manhã (9h às 13h)`, available: true, isNextDay: true });
      slots.push({ id: 'afternoon', label: `${dayPrefix} - Tarde (14h às 18h)`, available: true, isNextDay: true });
    } else if (nextDay === 6) {
      slots.push({ id: 'saturday', label: `${dayPrefix} - Horário especial (9h às 14h)`, available: true, isNextDay: true });
    } else {
      slots.push({ id: 'morning', label: `${dayPrefix} - Manhã (9h às 13h)`, available: true, isNextDay: true });
      slots.push({ id: 'afternoon', label: `${dayPrefix} - Tarde (14h às 18h)`, available: true, isNextDay: true });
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
  const { items, subtotal, shipping, total, clearCart, updateShipping, validateCart, isSyncing } = useCartContext();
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
    pickupTimeSlot: '',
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
  const [paymentStep, setPaymentStep] = useState<'select' | 'pix_waiting' | 'success'>('select');
  const [pixPayment, setPixPayment] = useState<{ amount: number; payload: string; message: string } | null>(null);
  const [pixCopied, setPixCopied] = useState(false);
  const [successWhatsAppUrl, setSuccessWhatsAppUrl] = useState<string | null>(null);

  const [scheduleOverrides, setScheduleOverrides] = useState<Map<string, ScheduleOverride>>(new Map());

  useEffect(() => {
    const today = formatDate(new Date());
    supabase
      .from('delivery_schedule_overrides')
      .select('date, morning_enabled, afternoon_enabled, special_enabled')
      .gte('date', today)
      .then(({ data }) => {
        if (data) {
          const m = new Map<string, ScheduleOverride>();
          data.forEach((o: any) => m.set(o.date, o));
          setScheduleOverrides(m);
        }
      });
  }, []);

  // Prefill customer data when user is logged in (optional convenience)
  useEffect(() => {
    if (profile) {
      setCustomerData((prev) => ({
        name: prev.name || profile.name || '',
        email: prev.email || profile.email || '',
        phone: prev.phone,
      }));
    }
  }, [profile]);

  const availableTimeSlots = useMemo(() => getAvailableTimeSlots(scheduleOverrides), [scheduleOverrides]);

  // Handle Mercado Pago return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status') || params.get('mp_status');
    const mpOrderId = params.get('order_id');
    
    if (status === 'approved' && mpOrderId) {
      setPaymentStep('success');
      clearCart();
      window.history.replaceState({}, '', '/checkout');
      toast.success('Pagamento aprovado! Seu pedido foi confirmado. 🎉');
      
      // Fetch order from DB and send WhatsApp message to store
      (async () => {
        try {
          const { data: orderRows } = await (supabase.rpc as any)('get_order_public', { p_order_id: mpOrderId });
          const order = Array.isArray(orderRows) ? orderRows[0] : orderRows;
          
          const { data: orderItemsData } = await (supabase.rpc as any)('get_order_items_public', { p_order_id: mpOrderId });
          
          if (order && orderItemsData) {
            let message = '🌸 *Novo Pedido - Vânia Flores*\n\n';
            message += `*Pedido:* #${order.id.slice(0, 8)}\n`;
            message += `*Pagamento:* ${order.payment_method} ✅\n\n`;
            message += '*Produtos:*\n';
            orderItemsData.forEach((item: any) => {
              message += `• ${item.product_name} x${item.quantity} - ${formatPrice(item.total)}\n`;
            });
            let recipientNote = '';
            let pickupNote = '';
            let horarioNote = '';

            if (order.notes) {
              const notesParts = (order.notes as string).split(' | ');
              const extras = notesParts.filter((n: string) => n.startsWith('Adicional:'));
              const cardMsg = notesParts.find((n: string) => n.startsWith('Cartão personalizado:'));
              recipientNote = notesParts.find((n: string) => n.startsWith('Destinatário:')) || '';
              pickupNote = notesParts.find((n: string) => n.startsWith('Retirada por:')) || '';
              horarioNote = notesParts.find((n: string) => n.startsWith('Horário:')) || '';

              if (extras.length > 0) {
                message += '\n*Adicionais:*\n';
                extras.forEach((e: string) => { message += `• ${e.replace('Adicional: ', '')}\n`; });
              }
              if (cardMsg) {
                message += `\n*${cardMsg}*\n`;
              }
            }
            message += `\n*Subtotal:* ${formatPrice(order.subtotal)}`;
            if (order.shipping_price > 0) {
              message += `\n*Frete:* ${formatPrice(order.shipping_price)}`;
            }
            if (order.shipping_address === 'Retirada no local') {
              message += `\n*Frete:* Retirada no local (Grátis)`;
            }
            message += `\n*TOTAL: ${formatPrice(order.total)}*`;
            if (horarioNote) {
              message += `\n\n*${horarioNote}*`;
            }
            message += `\n\n*Cliente:* ${order.customer_name}`;
            if (order.customer_phone) message += `\n*Telefone:* ${order.customer_phone}`;
            if (recipientNote) message += `\n*${recipientNote}*`;
            if (pickupNote) message += `\n*${pickupNote}*`;
            if (order.shipping_address && order.shipping_address !== 'Retirada no local') {
              message += `\n*Endereço:* ${order.shipping_address}`;
            }
            
            const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
            setSuccessWhatsAppUrl(whatsappUrl);
            // Try to open automatically (may be blocked) — success page also shows a button
            const w = window.open(whatsappUrl, '_blank');
            if (!w) {
              toast.info('Clique no botão para enviar a confirmação no WhatsApp.');
            }
          }
        } catch (err) {
          if (import.meta.env.DEV) console.error('Error fetching order for WhatsApp:', err);
        }
      })();
    } else if (status === 'rejected') {
      toast.error('Pagamento recusado. Tente novamente ou escolha outra forma de pagamento.');
      window.history.replaceState({}, '', '/checkout');
    } else if (status === 'pending') {
      toast.info('Pagamento pendente. Você será notificado quando for confirmado.');
      setPaymentStep('success');
      clearCart();
      window.history.replaceState({}, '', '/checkout');
    }
  }, []);

  useEffect(() => {
    // Don't redirect if returning from Mercado Pago payment
    const params = new URLSearchParams(window.location.search);
    const hasMpReturn = params.get('status') || params.get('mp_status') || params.get('order_id');
    if (!isSyncing && items.length === 0 && paymentStep !== 'success' && !hasMpReturn) {
      navigate('/');
    }
  }, [items, navigate, paymentStep, isSyncing]);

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
      if (!deliveryData.pickupTimeSlot) newErrors.pickupTimeSlot = 'Selecione um horário de retirada';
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
      setPixPayment(null);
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
  const finalTotal = pixPayment?.amount ?? money(subtotal + shippingPrice + extrasTotal);

  const saveOrderToDatabase = async (paymentMethodLabel: string) => {
    try {
      const orderShippingPrice = deliveryData.type === 'pickup' ? 0 : (shippingCalc?.price || 0);
      const notesArr: string[] = [];
      if (deliveryData.type === 'delivery' && deliveryData.recipientName.trim()) {
        notesArr.push(`Destinatário: ${deliveryData.recipientName.trim()}`);
      }
      if (deliveryData.type === 'pickup' && deliveryData.pickupPersonName.trim()) {
        notesArr.push(`Retirada por: ${deliveryData.pickupPersonName.trim()}`);
      }
      const timeSlot = deliveryData.type === 'delivery' ? deliveryData.deliveryTimeSlot : deliveryData.pickupTimeSlot;
      if (timeSlot) {
        const selectedSlot = availableTimeSlots.find(s => s.id === timeSlot);
        const slotLabel = timeSlot === 'schedule'
          ? 'Agendamento para outro dia'
          : (selectedSlot?.label
            || (timeSlot === 'morning' ? 'Manhã (9h às 13h)'
              : timeSlot === 'afternoon' ? 'Tarde (14h às 18h)'
              : timeSlot === 'saturday' ? 'Sábado (10h às 14h)' : ''));
        const prefix = deliveryData.type === 'delivery' ? 'Horário de entrega' : 'Horário de retirada';
        if (slotLabel) notesArr.push(`${prefix}: ${slotLabel}`);
      }
      if (customCardMessage) notesArr.push(`Cartão personalizado: \"${customCardMessage}\"`);
      selectedExtras.forEach(id => {
        const extra = checkoutExtras.find(e => e.id === id);
        if (extra && id !== 'cartao-personalizado') notesArr.push(`Adicional: ${extra.name}`);
      });

      const newOrderId = crypto.randomUUID();
      const { error: orderError } = await supabase
        .from('orders')
        .insert({
          id: newOrderId,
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
          payment_method: paymentMethodLabel,
          notes: notesArr.length > 0 ? notesArr.join(' | ') : null,
        });
      const order = orderError ? null : { id: newOrderId };

      if (orderError) {
        console.error('Order save error:', orderError);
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
        let { error: itemsError } = await supabase.from('order_items').insert(orderItems);
        if (itemsError) ({ error: itemsError } = await supabase.from('order_items').insert(orderItems));
        if (itemsError) {
          console.error('Order items save error:', itemsError);
          return null;
        }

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

  const buildWhatsAppOrderMessage = () => {
    let message = '🌸 *Pedido Vânia Flores*\n\n';
    message += '*Produtos:*\n';
    items.forEach(item => {
      message += `• ${item.name} x${item.quantity} - ${formatPrice(item.price * item.quantity)}\n`;
    });

    if (extrasTotal > 0) {
      message += '\n*Adicionais:*\n';
      selectedExtras.forEach(id => {
        const extra = checkoutExtras.find(e => e.id === id);
        if (extra) message += `• ${extra.name} - ${formatPrice(extra.price)}\n`;
      });
    }

    if (customCardMessage) {
      message += `\n*Mensagem do cartão:* \"${customCardMessage}\"\n`;
    }

    message += `\n*Subtotal:* ${formatPrice(subtotal + extrasTotal)}`;
    if (deliveryData.type === 'delivery' && shippingCalc) {
      message += `\n*Frete (${shippingCalc.regionName}):* ${formatPrice(shippingCalc.price)}`;
    } else if (deliveryData.type === 'pickup') {
      message += `\n*Frete:* Retirada no local (Grátis)`;
    }
    message += `\n*TOTAL: ${formatPrice(finalTotal)}*`;

    message += `\n\n*Cliente:* ${customerData.name}`;
    message += `\n*Telefone:* ${customerData.phone}`;

    if (deliveryData.type === 'delivery') {
      message += `\n*Destinatário:* ${deliveryData.recipientName}`;
      message += `\n*Endereço:* ${deliveryData.address}, ${deliveryData.number} - ${deliveryData.neighborhood}, ${deliveryData.city}`;
      if (deliveryData.deliveryTimeSlot) {
        const slot = availableTimeSlots.find(s => s.id === deliveryData.deliveryTimeSlot);
        message += `\n*Horário de entrega:* ${slot?.label || deliveryData.deliveryTimeSlot}`;
      }
    } else {
      message += `\n*Retirada por:* ${deliveryData.pickupPersonName}`;
      if (deliveryData.pickupTimeSlot) {
        const slot = availableTimeSlots.find(s => s.id === deliveryData.pickupTimeSlot);
        const scheduleLabel = deliveryData.pickupTimeSlot === 'schedule' ? 'Agendamento para outro dia' : slot?.label;
        message += `\n*Horário de retirada:* ${scheduleLabel || deliveryData.pickupTimeSlot}`;
      }
    }

    return message;
  };

  const handlePixPayment = async () => {
    setIsProcessing(true);
    try {
      if (!await validateCart()) return;
      const payment = { amount: finalTotal, payload: buildPixPayload(PIX_KEY, PIX_HOLDER_NAME, finalTotal),
        message: buildWhatsAppOrderMessage() };
      let savedId = await saveOrderToDatabase('PIX');
      if (!savedId) savedId = await saveOrderToDatabase('PIX');
      if (!savedId) {
        toast.error('Não conseguimos registrar seu pedido. Verifique sua internet e tente novamente.');
        return;
      }
      setPixPayment(payment);
      setPaymentStep('pix_waiting');
      toast.success('Pedido registrado! Realize o PIX para confirmar.');
    } catch (err) {
      toast.error('Erro ao registrar pedido. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardPayment = async () => {
    setIsProcessing(true);
    try {
      if (!await validateCart()) return;
      let orderId = await saveOrderToDatabase('Cartão (Mercado Pago)');
      if (!orderId) orderId = await saveOrderToDatabase('Cartão (Mercado Pago)');
      if (!orderId) {
        toast.error('Erro ao registrar pedido. Tente novamente.');
        return;
      }

      // Get extras details for the preference
      const extrasDetails = selectedExtras.map(id => {
        const extra = checkoutExtras.find(e => e.id === id);
        return extra ? { name: extra.name, price: extra.price } : null;
      }).filter(Boolean) as { name: string; price: number }[];

      const backUrl = window.location.origin;

      const { data, error } = await supabase.functions.invoke('mercadopago-checkout', {
        body: {
          items: items.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
          shippingPrice: shippingPrice,
          extrasTotal,
          extras: extrasDetails,
          customerEmail: customerData.email,
          customerName: customerData.name,
          orderId,
          backUrl,
        },
      });

      if (error || data?.error) {
        if (import.meta.env.DEV) console.error('MP error:', error || data?.error);
        toast.error('Erro ao criar pagamento. Tente novamente.');
        return;
      }

      // Redirect to Mercado Pago checkout
      if (data?.init_point) {
        window.location.href = data.init_point;
      }
    } catch (err) {
      if (import.meta.env.DEV) console.error('Card payment error:', err);
      toast.error('Erro ao processar pagamento. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinalize = () => {
    if (paymentMethod === 'pix') {
      handlePixPayment();
    } else {
      handleCardPayment();
    }
  };

  const copyPixCode = () => {
    if (!pixPayment) return;
    navigator.clipboard.writeText(pixPayment.payload);
    setPixCopied(true);
    toast.success('Código PIX com o valor do pedido copiado!');
    setTimeout(() => setPixCopied(false), 3000);
  };

  const handlePixConfirmWhatsApp = () => {
    let message = pixPayment?.message || buildWhatsAppOrderMessage();
    message += `\n\n✅ *Pagamento via PIX realizado*`;
    message += `\nJá efetuei o PIX e gostaria de confirmar meu pedido!`;

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    setPaymentStep('success');
    clearCart();
  };

  const params = new URLSearchParams(window.location.search);
  const hasMpReturn = params.get('status') || params.get('mp_status') || params.get('order_id');
  if (items.length === 0 && paymentStep !== 'success' && !hasMpReturn) return null;

  // Cadastro é opcional — qualquer pessoa pode finalizar a compra como visitante.

  // Blocked dates check (temporary blocks for specific dates)
  const BLOCKED_DATES: string[] = []; // Nenhuma data bloqueada no momento
  const todayStr = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  })();
  const isSalesBlocked = BLOCKED_DATES.includes(todayStr);

  if (isSalesBlocked && paymentStep !== 'success') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="text-primary" size={40} />
            </div>
            <h1 className="font-serif text-3xl font-bold mb-4">Vendas Pausadas</h1>
            <p className="text-muted-foreground mb-6">
              Nossas vendas estão temporariamente pausadas hoje. Voltamos ao normal em breve! 🌸
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              Enquanto isso, continue navegando pelos nossos produtos.
            </p>
            <Button onClick={() => navigate('/')} className="gap-2">
              <ArrowLeft size={18} />
              Voltar para a loja
            </Button>
          </div>
        </main>
        <Footer />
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
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-primary" size={40} />
            </div>
            <h1 className="font-serif text-3xl font-bold mb-4">Pedido Registrado!</h1>
            <p className="text-muted-foreground mb-6">
              Seu pedido foi recebido e está sendo preparado com muito carinho. 💐
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Para garantir a confirmação, envie a mensagem da sua compra no WhatsApp da Vânia Flores.
            </p>
            <div className="flex flex-col gap-3">
              {successWhatsAppUrl && (
                <Button
                  asChild
                  size="lg"
                  className="gap-2 bg-[#25D366] hover:bg-[#20BA5C] text-white"
                >
                  <a href={successWhatsAppUrl} target="_blank" rel="noopener noreferrer">
                    Enviar confirmação no WhatsApp
                  </a>
                </Button>
              )}
              <Button variant="outline" onClick={() => navigate('/')} className="gap-2">
                Voltar para a loja
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {CHECKOUT_SEO}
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
                      <Label htmlFor="recipientName">Nome do Destinatário * <span className="text-xs text-muted-foreground">(máx. 20 caracteres)</span></Label>
                        <Input
                          id="recipientName"
                          value={deliveryData.recipientName}
                          onChange={(e) => setDeliveryData({...deliveryData, recipientName: e.target.value.slice(0, 20)})}
                          className={errors.recipientName ? 'border-destructive' : ''}
                          placeholder="Nome de quem vai receber"
                          maxLength={20}
                        />
                        <p className="text-xs text-muted-foreground mt-1 text-right">{deliveryData.recipientName.length}/20</p>
                        {errors.recipientName && <p className="text-sm text-destructive mt-1">{errors.recipientName}</p>}
                      </div>
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-2">
                        <p className="text-sm text-amber-800 flex items-center gap-2">
                          <span>⚠️</span>
                          <span>Preencha o endereço <strong>completo e sem abreviações</strong> para o cálculo correto do frete. Ex: "Rua das Flores" e não "R. das Flores".</span>
                        </p>
                      </div>
                      <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 mb-2">
                        <p className="text-sm text-rose-800 flex items-start gap-2">
                          <span>ℹ️</span>
                          <span>
                            <strong>Aviso importante:</strong> Se sua entrega for para escola, hospital, aeroporto ou região
                            de difícil acesso, chama a gente no <strong>WhatsApp</strong> antes de finalizar no site para a
                            gente garantir que chegará tudo perfeito!
                          </span>
                        </p>
                      </div>
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <Label htmlFor="address">Endereço *</Label>
                          <Input
                            id="address"
                            value={deliveryData.address}
                            onChange={(e) => { setDeliveryData({...deliveryData, address: e.target.value}); setShippingCalc(null); }}
                            className={errors.address ? 'border-destructive' : ''}
                            placeholder="Rua, Avenida... (sem abreviações)"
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
                          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-3">
                            <p className="text-sm text-amber-800 font-medium mb-1">⚠️ Atenção</p>
                            <p className="text-sm text-amber-700">
                              📅 Agendamentos são permitidos para até <strong>5 dias</strong> após a data da compra. Após o pagamento, informe a data desejada no WhatsApp junto com o comprovante.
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

                      {/* Pickup Time Slot */}
                      <div>
                        <Label className="flex items-center gap-2">
                          <Clock size={16} className="text-primary" />
                          Horário de Retirada *
                        </Label>
                        <div className="space-y-3 mt-2">
                          {availableTimeSlots.map((slot) => (
                            <button
                              key={slot.id}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setDeliveryData({...deliveryData, pickupTimeSlot: slot.id})}
                              className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                                !slot.available
                                  ? 'border-border bg-muted/30 opacity-50 cursor-not-allowed'
                                  : deliveryData.pickupTimeSlot === slot.id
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
                            onClick={() => setDeliveryData({...deliveryData, pickupTimeSlot: 'schedule'})}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                              deliveryData.pickupTimeSlot === 'schedule'
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <CalendarDays size={18} />
                            <div className="flex-1">
                              <span className="font-medium">Agendar retirada para outro dia</span>
                              <p className="text-xs text-muted-foreground mt-0.5">Entre em contato para agendar a melhor data</p>
                            </div>
                          </button>
                        </div>

                        {deliveryData.pickupTimeSlot === 'schedule' && (
                          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-3">
                            <p className="text-sm text-amber-800 font-medium mb-1">⚠️ Atenção</p>
                            <p className="text-sm text-amber-700">
                              📅 Agendamentos são permitidos para até <strong>5 dias</strong> após a data da compra. Após o pagamento, informe a data desejada no WhatsApp junto com o comprovante.
                            </p>
                          </div>
                        )}

                        {errors.pickupTimeSlot && <p className="text-sm text-destructive mt-1">{errors.pickupTimeSlot}</p>}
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
                    <div className="space-y-4">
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
                            <p className="text-sm text-muted-foreground">Pagamento instantâneo - Copie a chave e pague pelo app do seu banco</p>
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
                            <p className="font-medium">Cartão de Crédito / Débito</p>
                            <p className="text-sm text-muted-foreground">Pague com cartão via Mercado Pago - Parcele em até 12x</p>
                          </div>
                        </label>
                      </RadioGroup>

                      {/* Payment warnings */}
                      {paymentMethod === 'pix' && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                          <p className="text-sm text-amber-800 font-medium mb-1">⚠️ Importante - PIX</p>
                          <p className="text-sm text-amber-700">
                            As compras via PIX só são confirmadas após o envio do comprovante de pagamento no WhatsApp. Sem o comprovante, o pedido não será processado.
                          </p>
                        </div>
                      )}
                      {paymentMethod === 'card' && (
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                          <p className="text-sm text-blue-800 font-medium mb-1">ℹ️ Importante - Cartão</p>
                          <p className="text-sm text-blue-700">
                            Após o pagamento pelo Mercado Pago, você será redirecionado para o WhatsApp para confirmação do seu pedido. Aguarde o redirecionamento.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* PIX Payment Screen */}
                  {paymentStep === 'pix_waiting' && (
                    <div className="space-y-6">
                      <div className="bg-muted/50 rounded-2xl p-6 text-center">
                        <h3 className="font-semibold text-lg mb-2">Pague via PIX</h3>
                        <p className="text-sm text-muted-foreground mb-6">
                          Escaneie ou copie o código PIX abaixo. Ele já inclui o valor total deste pedido.
                        </p>

                        {/* QR Code */}
                        <div className="flex justify-center mb-4">
                          <div className="bg-white p-4 rounded-xl shadow-sm inline-block">
                            <QRCodeSVG
                              value={pixPayment?.payload || ''}
                              size={200}
                              level="H"
                              includeMargin
                            />
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-4">
                          Escaneie o QR Code acima ou copie o código abaixo
                        </p>

                        <div className="bg-background rounded-xl p-4 mb-4 space-y-3">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">PIX Copia e Cola (com valor)</p>
                            <div className="flex gap-2">
                              <Input 
                                value={pixPayment?.payload || ''}
                                readOnly
                                aria-label="PIX Copia e Cola"
                                className="text-xs font-mono text-center"
                              />
                              <Button 
                                variant="outline" 
                                size="icon" 
                                onClick={copyPixCode}
                                aria-label="Copiar código PIX"
                                className="shrink-0"
                              >
                                {pixCopied ? <Check size={16} /> : <Copy size={16} />}
                              </Button>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Titular</p>
                            <p className="font-medium text-sm">{PIX_HOLDER_NAME}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Banco</p>
                            <p className="font-medium text-sm">Itaú Unibanco</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Valor a pagar</p>
                            <p className="font-bold text-xl text-primary">{formatPrice(finalTotal)}</p>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground mb-4">
                          Após efetuar o PIX, clique no botão abaixo para confirmar o pedido pelo WhatsApp.
                        </p>

                        <Button 
                          onClick={handlePixConfirmWhatsApp} 
                          className="w-full gap-2"
                        >
                          <MessageCircle size={18} />
                          Já paguei - Confirmar pelo WhatsApp
                        </Button>
                      </div>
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
                        <CreditCard size={18} />
                        Pagar com Cartão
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
