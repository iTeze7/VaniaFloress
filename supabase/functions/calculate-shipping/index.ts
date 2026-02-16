import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Store coordinates (Rua Benedito Valadares Ribeiro, 413, Vila Nova Cumbica, Guarulhos)
const STORE_LAT = -23.4448;
const STORE_LON = -46.4780;

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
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
  // Use floor so 4.1-4.9 = 4km, 5.0-5.9 = 5km, etc.
  const roundedKm = Math.floor(distanceKm);

  if (roundedKm <= 4) {
    return { price: 14.0, estimatedDays: "1 dia útil" };
  }

  const extraKm = roundedKm - 4;
  const price = 14.0 + extraKm * 3.0;

  let estimatedDays = "1 dia útil";
  if (roundedKm > 15) estimatedDays = "1-2 dias úteis";
  if (roundedKm > 30) estimatedDays = "2-3 dias úteis";

  return { price, estimatedDays };
}

async function geocodeWithNominatim(query: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=br`;
    const res = await fetch(url, { headers: { "User-Agent": "VaniaFlores/1.0" } });
    const data = await res.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
    }
  } catch {
    // ignore
  }
  return null;
}

async function geocodeAddress(address: string, number: string, neighborhood: string, city: string, cep: string): Promise<{ lat: number; lon: number } | null> {
  // Strategy 1: Full address with number
  let result = await geocodeWithNominatim(`${address} ${number}, ${neighborhood}, ${city}, SP, Brasil`);
  if (result) return result;

  // Strategy 2: Address without number
  result = await geocodeWithNominatim(`${address}, ${city}, SP, Brasil`);
  if (result) return result;

  // Strategy 3: Neighborhood + city
  if (neighborhood) {
    result = await geocodeWithNominatim(`${neighborhood}, ${city}, SP, Brasil`);
    if (result) return result;
  }

  // Strategy 4: CEP only
  if (cep) {
    const cepClean = cep.replace(/\D/g, "");
    result = await geocodeWithNominatim(`${cepClean}, Brasil`);
    if (result) return result;
  }

  // Strategy 5: City only (last resort - least precise)
  result = await geocodeWithNominatim(`${city}, SP, Brasil`);
  if (result) return result;

  return null;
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

    const coords = await geocodeAddress(
      address || "",
      number || "",
      neighborhood || "",
      city || "",
      cep || ""
    );

    if (!coords) {
      return new Response(
        JSON.stringify({ error: "Não foi possível localizar o endereço. Verifique os dados informados." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const distance = haversineDistance(STORE_LAT, STORE_LON, coords.lat, coords.lon);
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
