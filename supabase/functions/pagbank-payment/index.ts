import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const PAGBANK_API_URL = 'https://api.pagseguro.com';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PAGBANK_TOKEN = Deno.env.get('PAGBANK_TOKEN');
    if (!PAGBANK_TOKEN) {
      return new Response(JSON.stringify({ error: 'PagBank token not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { action, orderData, orderId } = body;

    if (action === 'create_pix') {
      return await createPixOrder(PAGBANK_TOKEN, orderData);
    } else if (action === 'create_card') {
      return await createCardOrder(PAGBANK_TOKEN, orderData);
    } else if (action === 'check_status') {
      return await checkOrderStatus(PAGBANK_TOKEN, orderId);
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('PagBank error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function createPixOrder(token: string, orderData: any) {
  const { referenceId, customerName, customerEmail, customerPhone, items, totalAmount } = orderData;

  // Phone parsing
  const phoneDigits = customerPhone.replace(/\D/g, '');
  const phoneArea = phoneDigits.substring(0, 2);
  const phoneNumber = phoneDigits.substring(2);

  const payload = {
    reference_id: referenceId,
    customer: {
      name: customerName,
      email: customerEmail,
      tax_id: '00000000000', // CPF placeholder - PagBank requires it
      phones: [
        {
          country: '55',
          area: phoneArea,
          number: phoneNumber,
          type: 'MOBILE',
        },
      ],
    },
    items: items.map((item: any, index: number) => ({
      reference_id: `item-${index}`,
      name: item.name.substring(0, 64),
      quantity: item.quantity,
      unit_amount: Math.round(item.price * 100), // centavos
    })),
    qr_codes: [
      {
        amount: {
          value: Math.round(totalAmount * 100), // centavos
        },
        expiration_date: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 min
      },
    ],
    notification_urls: [],
  };

  const response = await fetch(`${PAGBANK_API_URL}/orders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'x-api-version': '4.0',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error('PagBank PIX error:', JSON.stringify(data));
    return new Response(JSON.stringify({ error: 'Erro ao criar pagamento PIX', details: data }), {
      status: response.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Extract QR code info
  const qrCode = data.qr_codes?.[0];
  const pixLink = qrCode?.links?.find((l: any) => l.media === 'image/png');

  return new Response(JSON.stringify({
    orderId: data.id,
    qrCodeText: qrCode?.text || '',
    qrCodeImage: pixLink?.href || '',
    expirationDate: qrCode?.expiration_date,
    status: data.status,
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function createCardOrder(token: string, orderData: any) {
  const { referenceId, customerName, customerEmail, customerPhone, items, totalAmount, card } = orderData;

  const phoneDigits = customerPhone.replace(/\D/g, '');
  const phoneArea = phoneDigits.substring(0, 2);
  const phoneNumber = phoneDigits.substring(2);

  const payload = {
    reference_id: referenceId,
    customer: {
      name: customerName,
      email: customerEmail,
      tax_id: card.holderCpf.replace(/\D/g, ''),
      phones: [
        {
          country: '55',
          area: phoneArea,
          number: phoneNumber,
          type: 'MOBILE',
        },
      ],
    },
    items: items.map((item: any, index: number) => ({
      reference_id: `item-${index}`,
      name: item.name.substring(0, 64),
      quantity: item.quantity,
      unit_amount: Math.round(item.price * 100),
    })),
    charges: [
      {
        reference_id: `charge-${referenceId}`,
        description: 'Vânia Flores - Pedido',
        amount: {
          value: Math.round(totalAmount * 100),
          currency: 'BRL',
        },
        payment_method: {
          type: 'CREDIT_CARD',
          installments: card.installments || 1,
          capture: true,
          card: {
            number: card.number.replace(/\s/g, ''),
            exp_month: card.expMonth,
            exp_year: card.expYear,
            security_code: card.cvv,
            holder: {
              name: card.holderName,
              tax_id: card.holderCpf.replace(/\D/g, ''),
            },
          },
        },
      },
    ],
    notification_urls: [],
  };

  const response = await fetch(`${PAGBANK_API_URL}/orders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'x-api-version': '4.0',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error('PagBank Card error:', JSON.stringify(data));
    return new Response(JSON.stringify({ error: 'Erro ao processar pagamento', details: data }), {
      status: response.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const charge = data.charges?.[0];

  return new Response(JSON.stringify({
    orderId: data.id,
    status: charge?.status || data.status,
    chargeId: charge?.id,
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function checkOrderStatus(token: string, orderId: string) {
  const response = await fetch(`${PAGBANK_API_URL}/orders/${orderId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'x-api-version': '4.0',
    },
  });

  const data = await response.json();

  if (!response.ok) {
    return new Response(JSON.stringify({ error: 'Erro ao consultar status' }), {
      status: response.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({
    orderId: data.id,
    status: data.status,
    charges: data.charges,
    qrCodes: data.qr_codes,
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
