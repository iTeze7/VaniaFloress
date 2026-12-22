import { useState, useEffect } from 'react';
import { Gift } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Product } from '@/data/products';
import { products as staticProducts } from '@/data/products';
import ProductCard from './ProductCard';
import { resolveProductImage } from '@/utils/productImages';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';

type Category = 'todos' | 'flores' | 'cestas' | 'arranjos' | 'datas-comemorativas' | 'promocoes';
const PRODUCTS_PER_PAGE = 21;

// Custom events for search and category filter
declare global {
  interface WindowEventMap {
    'searchProducts': CustomEvent<string>;
    'filterCategory': CustomEvent<string>;
  }
}

interface StockData {
  [productId: number]: number;
}

interface PromoData {
  [productId: number]: { isPromotional: boolean; label: string | null };
}

const ProductGrid = () => {
  const [activeCategory, setActiveCategory] = useState<Category>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [stockData, setStockData] = useState<StockData>({});
  const [promoData, setPromoData] = useState<PromoData>({});
  const [dbProducts, setDbProducts] = useState<Product[]>([]);

  // Fetch products from database and map with catálogo estático (imagem/avisos)
  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true);
      
      if (!error && data) {
        const stockMap: StockData = {};
        const promoMap: PromoData = {};
        data.forEach((p) => {
          stockMap[p.id] = p.stock;
          promoMap[p.id] = {
            isPromotional: (p as any).is_promotional ?? false,
            label: (p as any).promotional_label ?? null,
          };
        });
        setStockData(stockMap);
        setPromoData(promoMap);

        const staticMap = new Map(staticProducts.map((p) => [p.id, p]));
        const mergedProducts: Product[] = data
          .filter((p) => ['flores', 'cestas', 'arranjos', 'datas-comemorativas'].includes(p.category))
          .map((p) => {
            const staticProduct = staticMap.get(p.id);
            const dbCharacteristics = (p as any).characteristics as string[] | null | undefined;

            return {
              id: p.id,
              name: p.name,
              description: p.description,
              price: p.price,
              image: resolveProductImage(p.image_url) || staticProduct?.image || '/placeholder.svg',
              category: p.category as 'flores' | 'cestas' | 'arranjos' | 'datas-comemorativas',
              characteristics: dbCharacteristics && dbCharacteristics.length > 0
                ? dbCharacteristics
                : (staticProduct?.characteristics || []),
              care: p.care && p.care.length > 0 ? p.care : (staticProduct?.care || []),
              preOrderNotice: staticProduct?.preOrderNotice,
              colorVariants: staticProduct?.colorVariants,
              tag: staticProduct?.tag,
            };
          });

        setDbProducts(mergedProducts);
      }
    };
    
    fetchProducts();
    window.addEventListener('focus', fetchProducts);
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('stock-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'products',
        },
        (payload) => {
          const newRow = payload.new as { id?: number; stock?: number };
          if (typeof newRow.id === 'number') {
            setStockData(prev => ({
              ...prev,
              [newRow.id]: newRow.stock ?? 0,
            }));
          }

          // Re-fetch products on any change to reflect nome/preço/características em tempo real
          fetchProducts();
        }
      )
      .subscribe();
    
    return () => {
      window.removeEventListener('focus', fetchProducts);
      supabase.removeChannel(channel);
    };
  }, []);

  const allProducts = dbProducts;
  const categories: { id: Category; label: string; emoji: string }[] = [
    { id: 'todos', label: 'Todos', emoji: '✨' },
    { id: 'flores', label: 'Buquês', emoji: '💐' },
    { id: 'cestas', label: 'Cestas', emoji: '🎁' },
    { id: 'arranjos', label: 'Arranjos', emoji: '🌸' },
    { id: 'datas-comemorativas', label: 'Datas Comemorativas', emoji: '🎉' },
    { id: 'promocoes', label: 'Promoções', emoji: '🔥' },
  ];

  // Listen for search events from Header
  useEffect(() => {
    const handleSearch = (event: CustomEvent<string>) => {
      setSearchQuery(event.detail.toLowerCase());
      setActiveCategory('todos'); // Reset category when searching
      setCurrentPage(1); // Reset to first page when searching
    };

    window.addEventListener('searchProducts', handleSearch);
    return () => window.removeEventListener('searchProducts', handleSearch);
  }, []);

  // Listen for category filter events from Header
  useEffect(() => {
    const handleCategoryFilter = (event: CustomEvent<string>) => {
      const categoryMap: Record<string, Category> = {
        buques: 'flores',
        cestas: 'cestas',
        arranjos: 'arranjos',
        'datas-comemorativas': 'datas-comemorativas',
        promocoes: 'promocoes',
      };
      const mappedCategory = categoryMap[event.detail] || 'todos';
      setActiveCategory(mappedCategory);
      setSearchQuery(''); // Clear search when filtering by category
      setCurrentPage(1); // Reset to first page when filtering
    };

    window.addEventListener('filterCategory', handleCategoryFilter);
    return () => window.removeEventListener('filterCategory', handleCategoryFilter);
  }, []);

  const filteredProducts = allProducts
    .filter(p => {
      const matchesCategory =
        activeCategory === 'todos' ||
        (activeCategory === 'promocoes'
          ? promoData[p.id]?.isPromotional === true
          : p.category === activeCategory);
      const matchesSearch = searchQuery === '' || 
        p.name.toLowerCase().includes(searchQuery) ||
        p.description.toLowerCase().includes(searchQuery);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      // Products with stock appear first
      const aStock = stockData[a.id] ?? 0;
      const bStock = stockData[b.id] ?? 0;
      const aInStock = aStock > 0 ? 1 : 0;
      const bInStock = bStock > 0 ? 1 : 0;
      if (bInStock !== aInStock) return bInStock - aInStock;
      // Then products with tags
      const aHasTag = a.tag ? 1 : 0;
      const bHasTag = b.tag ? 1 : 0;
      return bHasTag - aHasTag;
    });

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to products section
    document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
  };

  const getVisiblePages = () => {
    const pages: (number | 'ellipsis')[] = [];
    
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push('ellipsis');
      }
      
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (currentPage < totalPages - 2) {
        pages.push('ellipsis');
      }
      
      pages.push(totalPages);
    }
    
    return pages;
  };

  const PaginationControls = () => {
    if (totalPages <= 1) return null;
    
    return (
      <Pagination className="my-6">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious 
              onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
              className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            />
          </PaginationItem>
          
          {getVisiblePages().map((page, index) => (
            <PaginationItem key={index}>
              {page === 'ellipsis' ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink
                  onClick={() => handlePageChange(page)}
                  isActive={currentPage === page}
                  className="cursor-pointer"
                >
                  {page}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
          
          <PaginationItem>
            <PaginationNext 
              onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
              className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    );
  };

  return (
    <section id="produtos" className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-christmas-gold/30 bg-christmas-gold/10 px-4 py-2 text-sm font-semibold text-christmas-green">
            <Gift size={17} className="text-christmas-red" />
            Presentes que espalham amor neste Natal
          </p>
          <h2 className="section-title">
            Nossos <span className="gradient-text">Produtos</span>
          </h2>
          <p className="section-subtitle">
            Cada arranjo é criado com carinho e dedicação para tornar seus momentos ainda mais especiais
          </p>
        </div>

        {/* Search Results Indicator */}
        {searchQuery && (
          <div className="text-center mb-6">
            <p className="text-muted-foreground">
              Resultados para: <span className="font-medium text-foreground">"{searchQuery}"</span>
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                  window.dispatchEvent(new CustomEvent('clearSearch'));
                }}
                className="ml-2 text-primary hover:underline"
              >
                Limpar
              </button>
            </p>
          </div>
        )}

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                setSearchQuery('');
                setCurrentPage(1);
                window.dispatchEvent(new CustomEvent('clearSearch'));
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all duration-300 ${
                activeCategory === cat.id && !searchQuery
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <span>{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Products Count & Top Pagination */}
        <div className="flex flex-col items-center mb-8">
          <p className="text-sm text-muted-foreground mb-2">
            Mostrando {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} de {filteredProducts.length} produtos
          </p>
          <PaginationControls />
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {paginatedProducts.map((product, index) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              index={index} 
              stock={stockData[product.id]}
              isPromotional={promoData[product.id]?.isPromotional}
              promotionalLabel={promoData[product.id]?.label}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Nenhum produto encontrado.
            </p>
          </div>
        )}

        {/* Bottom Pagination */}
        <div className="mt-12">
          <PaginationControls />
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;
