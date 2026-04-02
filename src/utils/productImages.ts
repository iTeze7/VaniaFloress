// Eagerly import all product images so Vite can resolve them at build time
const jpegModules = import.meta.glob<{ default: string }>(
  '/src/assets/products/*.jpeg',
  { eager: true }
);

const jpgModules = import.meta.glob<{ default: string }>(
  '/src/assets/products/*.jpg',
  { eager: true }
);

const pngModules = import.meta.glob<{ default: string }>(
  '/src/assets/products/*.png',
  { eager: true }
);

// Build a map: "/src/assets/products/file.jpeg" → resolved URL
const imageMap: Record<string, string> = {};
for (const modules of [jpegModules, jpgModules, pngModules]) {
  for (const [path, mod] of Object.entries(modules)) {
    imageMap[path] = mod.default;
  }
}

/**
 * Resolves a product image URL.
 * If the URL is a /src/assets/products/ path, returns the Vite-resolved URL.
 * Otherwise returns the URL as-is (e.g. Supabase storage URLs).
 */
export function resolveProductImage(imageUrl: string | null | undefined): string {
  if (!imageUrl) return '/placeholder.svg';
  
  // If it's a local asset path, resolve via Vite
  if (imageUrl.startsWith('/src/assets/products/')) {
    return imageMap[imageUrl] || '/placeholder.svg';
  }
  
  // External URLs (Supabase storage, etc.) pass through
  return imageUrl;
}
