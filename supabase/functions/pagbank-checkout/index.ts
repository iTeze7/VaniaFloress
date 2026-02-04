import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface OrderItem {
  name: string;
  quantity: number;
  unit_amount: number;
}

interface CheckoutRequest {
  items: OrderItem[];
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_price: number;
  delivery_type: 'delivery' | 'pickup';
  shipping_address?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PAGBANK_TOKEN = Deno.env.get("PAGBANK_TOKEN");
    if (!PAGBANK_TOKEN) {
      throw new Error("PAGBANK_TOKEN is not configured");
    }

    const body: CheckoutRequest = await req.json();
    const { items, customer_name, customer_email, customer_phone, shipping_price, delivery_type, shipping_address } = body;

    if (!items || items.length === 0) {
      throw new Error("No items provided");
    }

    // Calculate total in centavos
    const itemsTotal = items.reduce((sum, item) => sum + (item.unit_amount * item.quantity), 0);
    const totalAmount = itemsTotal + (delivery_type === 'delivery' ? shipping_price : 0);

    // Format items for PagBank
    const pagbankItems = items.map((item, index) => ({
      reference_id: `item_${index + 1}`,
      name: item.name.substring(0, 64), // PagBank limit
      quantity: item.quantity,
      unit_amount: Math.round(item.unit_amount * 100), // Convert to centavos
    }));

    // Add shipping as an item if delivery
    if (delivery_type === 'delivery' && shipping_price > 0) {
      pagbankItems.push({
        reference_id: 'shipping',
        name: 'Frete',
        quantity: 1,
        unit_amount: Math.round(shipping_price * 100),
      });
    }

    const orderId = `ORDER_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Create checkout request for PagBank
    const checkoutPayload = {
      reference_id: orderId,
      customer: {
        name: customer_name,
        email: customer_email,
        tax_id: "", // CPF optional
        phones: customer_phone ? [
          {
            country: "55",
            area: customer_phone.substring(0, 2),
            number: customer_phone.substring(2).replace(/\D/g, ''),
            type: "MOBILE",
          }
        ] : [],
      },
      items: pagbankItems,
      redirect_urls: {
        return_url: `${req.headers.get("origin") || "https://id-preview--0df70696-c39b-41c9-ac62-4ed7d70660db.lovable.app"}/?pagamento=sucesso`,
        cancel_url: `${req.headers.get("origin") || "https://id-preview--0df70696-c39b-41c9-ac62-4ed7d70660db.lovable.app"}/?pagamento=cancelado`,
      },
      notification_urls: [],
    };

    console.log("Creating PagBank checkout:", JSON.stringify(checkoutPayload, null, 2));

    // Call PagBank API - using sandbox for testing, change to api.pagseguro.com for production
    const pagbankResponse = await fetch("https://sandbox.api.pagseguro.com/checkouts", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${PAGBANK_TOKEN}`,
        "Content-Type": "application/json",
        "x-api-version": "4.0",
      },
      body: JSON.stringify(checkoutPayload),
    });

    const responseText = await pagbankResponse.text();
    console.log("PagBank response status:", pagbankResponse.status);
    console.log("PagBank response:", responseText);

    if (!pagbankResponse.ok) {
      // Try production API if sandbox fails
      const prodResponse = await fetch("https://api.pagseguro.com/checkouts", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${PAGBANK_TOKEN}`,
          "Content-Type": "application/json",
          "x-api-version": "4.0",
        },
        body: JSON.stringify(checkoutPayload),
      });

      const prodResponseText = await prodResponse.text();
      console.log("PagBank prod response status:", prodResponse.status);
      console.log("PagBank prod response:", prodResponseText);

      if (!prodResponse.ok) {
        throw new Error(`PagBank error: ${prodResponseText}`);
      }

      const prodData = JSON.parse(prodResponseText);
      const checkoutUrl = prodData.links?.find((l: any) => l.rel === "PAY")?.href;

      return new Response(JSON.stringify({ 
        checkout_url: checkoutUrl,
        order_id: orderId,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = JSON.parse(responseText);
    const checkoutUrl = data.links?.find((l: any) => l.rel === "PAY")?.href;

    return new Response(JSON.stringify({ 
      checkout_url: checkoutUrl,
      order_id: orderId,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Checkout error:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Unknown error" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
