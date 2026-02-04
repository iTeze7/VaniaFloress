import { useState, useEffect } from 'react';
import { products } from '@/data/products';
import ProductCard from './ProductCard';

type Category = 'todos' | 'flores' | 'cestas' | 'arranjos';

// Custom events for search and category filter
declare global {
  interface WindowEventMap {
    'searchProducts': CustomEvent<string>;
    'filterCategory': CustomEvent<string>;
  }
}

const ProductGrid = () => {
  const [activeCategory, setActiveCategory] = useState<Category>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: { id: Category; label: string; emoji: string }[] = [
    { id: 'todos', label: 'Todos', emoji: '✨' },
    { id: 'flores', label: 'Buquês', emoji: '💐' },
    { id: 'cestas', label: 'Cestas', emoji: '🎁' },
    { id: 'arranjos', label: 'Arranjos', emoji: '🌸' },
  ];

  // Listen for search events from Header
  useEffect(() => {
    const handleSearch = (event: CustomEvent<string>) => {
      setSearchQuery(event.detail.toLowerCase());
      setActiveCategory('todos'); // Reset category when searching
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
      };
      const mappedCategory = categoryMap[event.detail] || 'todos';
      setActiveCategory(mappedCategory);
      setSearchQuery(''); // Clear search when filtering by category
    };

    window.addEventListener('filterCategory', handleCategoryFilter);
    return () => window.removeEventListener('filterCategory', handleCategoryFilter);
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'todos' || p.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      p.name.toLowerCase().includes(searchQuery) ||
      p.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="produtos" className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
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
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                setSearchQuery('');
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

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Nenhum produto encontrado.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;
