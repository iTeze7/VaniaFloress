import { useState } from 'react';
import { products } from '@/data/products';
import ProductCard from './ProductCard';

type Category = 'todos' | 'flores' | 'cestas' | 'presentes';

const ProductGrid = () => {
  const [activeCategory, setActiveCategory] = useState<Category>('todos');

  const categories: { id: Category; label: string; emoji: string }[] = [
    { id: 'todos', label: 'Todos', emoji: '✨' },
    { id: 'flores', label: 'Flores', emoji: '🌸' },
    { id: 'cestas', label: 'Cestas', emoji: '🎁' },
    { id: 'presentes', label: 'Presentes', emoji: '🎀' },
  ];

  const filteredProducts = activeCategory === 'todos'
    ? products
    : products.filter(p => p.category === activeCategory);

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

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all duration-300 ${
                activeCategory === cat.id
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
              Nenhum produto encontrado nesta categoria.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;
