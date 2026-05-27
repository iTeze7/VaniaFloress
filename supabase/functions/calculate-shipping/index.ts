import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";

// Store address
const STORE_ADDRESS = "Rua Benedito Valadares Ribeiro, 413";
const STORE_NEIGHBORHOOD = "Vila Nova Cumbica";
const STORE_CITY = "Guarulhos";
const STORE_CEP = "07232-080";
const STORE_FULL = `${STORE_ADDRESS}, ${STORE_NEIGHBORHOOD}, ${STORE_CITY}, SP, ${STORE_CEP}, Brasil`;

let storeCoords: { lat: number; lng: number } | null = null;

function calculatePrice(distanceKm: number): { price: number; estimatedDays: string } {
  const roundedKm = Math.floor(distanceKm);
  if (roundedKm <= 3) return { price: 14.0, estimatedDays: "1 dia útil" };
  const extraKm = roundedKm - 3;
  const price = 14.0 + extraKm * 4.5;
  let estimatedDays = "1 dia útil";
  if (roundedKm > 15) estimatedDays = "1-2 dias úteis";
  if (roundedKm > 30) estimatedDays = "2-3 dias úteis";
  return { price, estimatedDays };
}

function authHeaders() {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const GOOGLE_MAPS_API_KEY = Deno.env.get("GOOGLE_MAPS_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");
  if (!GOOGLE_MAPS_API_KEY) throw new Error("GOOGLE_MAPS_API_KEY not configured");
  return {
    "Authorization": `Bearer ${LOVABLE_API_KEY}`,
    "X-Connection-Api-Key": GOOGLE_MAPS_API_KEY,
  };
}

async function geocode(query: string): Promise<{ lat: number; lng: number; formatted: string } | null> {
  try {
    const url = `${GATEWAY_URL}/maps/api/geocode/json?address=${encodeURIComponent(query)}&region=br&components=country:BR`;
    const res = await fetch(url, { headers: authHeaders() });
    const data = await res.json();
    if (data.status === "OK" && data.results?.[0]) {
      const r = data.results[0];
      return { lat: r.geometry.location.lat, lng: r.geometry.location.lng, formatted: r.formatted_address };
    }
    console.log("Geocode failed:", query, data.status, data.error_message);
  } catch (e) {
    console.error("Geocode error:", e);
  }
  return null;
}

async function geocodeAddress(address: string, number: string, neighborhood: string, city: string, cep: string) {
  const cepClean = (cep || "").replace(/\D/g, "");
  const cepFmt = cepClean.length === 8 ? `${cepClean.slice(0,5)}-${cepClean.slice(5)}` : cepClean;

  const attempts = [
    `${address} ${number}, ${neighborhood}, ${city}, SP, ${cepFmt}, Brasil`,
    `${address} ${number}, ${city}, SP, Brasil`,
    `${cepFmt}, ${city}, SP, Brasil`,
    `${neighborhood}, ${city}, SP, Brasil`,
    `${cepFmt}, Brasil`,
  ].filter(q => q.replace(/[\s,SPBrasil]/g, "").length > 0);

  for (const q of attempts) {
    const r = await geocode(q);
    if (r) return r;
  }
  return null;
}

async function getDrivingDistanceKm(origin: {lat:number;lng:number}, dest: {lat:number;lng:number}): Promise<number | null> {
  try {
    const body = {
      origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
      destination: { location: { latLng: { latitude: dest.lat, longitude: dest.lng } } },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_AWARE",
    };
    const res = await fetch(`${GATEWAY_URL}/routes/directions/v2:computeRoutes`, {
      method: "POST",
      headers: {
        ...authHeaders(),
        "Content-Type": "application/json",
        "X-Goog-FieldMask": "routes.distanceMeters,routes.duration",
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (data.routes?.[0]?.distanceMeters) {
      return data.routes[0].distanceMeters / 1000;
    }
    console.log("Routes failed:", JSON.stringify(data));
  } catch (e) {
    console.error("Routes error:", e);
  }
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { address, number, neighborhood, city, cep } = await req.json();

    if (!address || !city) {
      return new Response(JSON.stringify({ error: "Endereço e cidade são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (!storeCoords) {
      const s = await geocode(STORE_FULL);
      storeCoords = s ? { lat: s.lat, lng: s.lng } : { lat: -23.4448, lng: -46.4780 };
      console.log("Store coords:", storeCoords);
    }

    const dest = await geocodeAddress(address || "", number || "", neighborhood || "", city || "", cep || "");
    if (!dest) {
      return new Response(JSON.stringify({ error: "Não foi possível localizar o endereço. Verifique os dados informados." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Real driving distance via Routes API
    let distanceKm = await getDrivingDistanceKm(storeCoords, { lat: dest.lat, lng: dest.lng });

    // Fallback to haversine * 1.4 if Routes fails
    if (distanceKm === null) {
      const R = 6371;
      const dLat = (dest.lat - storeCoords.lat) * Math.PI / 180;
      const dLon = (dest.lng - storeCoords.lng) * Math.PI / 180;
      const a = Math.sin(dLat/2)**2 + Math.cos(storeCoords.lat*Math.PI/180)*Math.cos(dest.lat*Math.PI/180)*Math.sin(dLon/2)**2;
      distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * 1.4;
    }

    const roundedDistance = Math.round(distanceKm * 10) / 10;
    const { price, estimatedDays } = calculatePrice(distanceKm);

    console.log(`Dest: ${dest.formatted}, Distance: ${roundedDistance}km, Price: R$${price}`);

    return new Response(JSON.stringify({
      success: true,
      distance: roundedDistance,
      price,
      estimatedDays,
      regionName: `${roundedDistance} km da loja`,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    console.error("Shipping calc error:", err);
    return new Response(JSON.stringify({ error: "Erro ao calcular frete. Tente novamente." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
