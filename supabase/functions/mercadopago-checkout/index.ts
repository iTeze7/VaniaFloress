import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CheckoutRequest {
  items: OrderItem[];
  shippingPrice: number;
  extrasTotal: number;
  extras: { name: string; price: number }[];
  customerEmail: string;
  customerName: string;
  orderId: string;
  backUrl: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const accessToken = Deno.env.get("MERCADO_PAGO_ACCESS_TOKEN");
    if (!accessToken) {
      throw new Error("MERCADO_PAGO_ACCESS_TOKEN not configured");
    }

    const body: CheckoutRequest = await req.json();
    const { items, shippingPrice, extrasTotal, extras, customerEmail, customerName, orderId, backUrl } = body;

    // Build preference items
    const preferenceItems = items.map((item) => ({
      id: String(item.id),
      title: item.name,
      quantity: item.quantity,
      unit_price: Number(item.price),
      currency_id: "BRL",
    }));

    // Add extras as items
    if (extras && extras.length > 0) {
      extras.forEach((extra, idx) => {
        preferenceItems.push({
          id: `extra-${idx}`,
          title: extra.name,
          quantity: 1,
          unit_price: Number(extra.price),
          currency_id: "BRL",
        });
      });
    }

    // Add shipping as item if > 0
    if (shippingPrice > 0) {
      preferenceItems.push({
        id: "shipping",
        title: "Frete",
        quantity: 1,
        unit_price: Number(shippingPrice),
        currency_id: "BRL",
      });
    }

    // Build notification URL for webhook
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const notificationUrl = `${supabaseUrl}/functions/v1/mercadopago-webhook`;

    const preference = {
      items: preferenceItems,
      payer: {
        email: customerEmail,
        name: customerName,
      },
      payment_methods: {
        excluded_payment_types: [
          { id: "ticket" },
          { id: "bank_transfer" },
        ],
        installments: 12,
      },
      back_urls: {
        success: `${backUrl}/checkout?status=approved&order_id=${orderId}`,
        failure: `${backUrl}/checkout?status=rejected&order_id=${orderId}`,
        pending: `${backUrl}/checkout?status=pending&order_id=${orderId}`,
      },
      auto_return: "approved",
      notification_url: notificationUrl,
      external_reference: orderId,
      statement_descriptor: "VANIA FLORES",
    };

    const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(preference),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Mercado Pago error:", JSON.stringify(data));
      throw new Error(`Mercado Pago API error [${response.status}]: ${JSON.stringify(data)}`);
    }

    return new Response(
      JSON.stringify({
        init_point: data.init_point,
        sandbox_init_point: data.sandbox_init_point,
        preference_id: data.id,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error creating preference:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
