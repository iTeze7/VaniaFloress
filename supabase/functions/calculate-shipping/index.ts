import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Store address for geocoding
const STORE_ADDRESS = "Rua Benedito Valadares Ribeiro, 413, Vila Nova Cumbica, Guarulhos, SP, Brasil";
let cachedStoreLat: number | null = null;
let cachedStoreLon: number | null = null;

async function getStoreCoords(): Promise<{ lat: number; lon: number }> {
  if (cachedStoreLat !== null && cachedStoreLon !== null) {
    return { lat: cachedStoreLat, lon: cachedStoreLon };
  }
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(STORE_ADDRESS)}&format=json&limit=1&countrycodes=br`;
  const res = await fetch(url, { headers: { "User-Agent": "VaniaFlores/1.0" } });
  const data = await res.json();
  if (data && data.length > 0) {
    cachedStoreLat = parseFloat(data[0].lat);
    cachedStoreLon = parseFloat(data[0].lon);
    return { lat: cachedStoreLat, lon: cachedStoreLon };
  }
  // Fallback coordinates if geocoding fails
  return { lat: -23.4448, lon: -46.4780 };
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculatePrice(distanceKm: number): { price: number; estimatedDays: string } {
  // Round distance up to nearest integer for pricing
  const roundedKm = Math.ceil(distanceKm);

  if (roundedKm <= 4) {
    return { price: 14.0, estimatedDays: "1 dia útil" };
  }

  // Above 4km: R$14 base + R$3 for each km above 4
  const extraKm = roundedKm - 4;
  const price = 14.0 + extraKm * 3.0;

  let estimatedDays = "1 dia útil";
  if (roundedKm > 15) estimatedDays = "1-2 dias úteis";
  if (roundedKm > 30) estimatedDays = "2-3 dias úteis";

  return { price, estimatedDays };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { address, number, neighborhood, city, cep } = await req.json();

    if (!address || !city) {
      return new Response(
        JSON.stringify({ error: "Endereço e cidade são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build search queries - try multiple formats for better geocoding
    const queries = [
      `${address}, ${number || ""}, ${neighborhood || ""}, ${city}, SP, Brasil`,
      `${address} ${number || ""}, ${city}, SP, Brasil`,
      `${neighborhood || ""}, ${city}, SP, Brasil`,
    ];

    if (cep) {
      const cepClean = cep.replace(/\D/g, "");
      queries.push(cepClean);
    }

    let customerLat: number | null = null;
    let customerLon: number | null = null;

    for (const query of queries) {
      if (customerLat !== null) break;
      
      const encodedQuery = encodeURIComponent(query.trim());
      const url = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&limit=1&countrycodes=br`;
      
      try {
        const res = await fetch(url, {
          headers: { "User-Agent": "VaniaFlores/1.0" },
        });
        const data = await res.json();
        
        if (data && data.length > 0) {
          customerLat = parseFloat(data[0].lat);
          customerLon = parseFloat(data[0].lon);
        }
      } catch {
        // Try next query
      }
    }

    if (customerLat === null || customerLon === null) {
      return new Response(
        JSON.stringify({ error: "Não foi possível localizar o endereço. Verifique os dados informados." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get store coordinates
    const store = await getStoreCoords();

    // Calculate straight-line distance (no multiplier - haversine is close enough for urban areas)
    const distance = haversineDistance(store.lat, store.lon, customerLat, customerLon);
    const roundedDistance = Math.round(distance * 10) / 10;

    const { price, estimatedDays } = calculatePrice(distance);

    return new Response(
      JSON.stringify({
        success: true,
        distance: roundedDistance,
        price,
        estimatedDays,
        regionName: `${roundedDistance} km da loja`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Shipping calc error:", err);
    return new Response(
      JSON.stringify({ error: "Erro ao calcular frete. Tente novamente." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
