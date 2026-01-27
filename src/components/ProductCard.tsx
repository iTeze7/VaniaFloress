import { Plus, Check } from 'lucide-react';
import { useState } from 'react';
import { Product } from '@/data/products';
import { useCartContext } from '@/contexts/CartContext';

interface ProductCardProps {
  product: Product;
  index: number;
}

const ProductCard = ({ product, index }: ProductCardProps) => {
  const { addItem } = useCartContext();
  const [isAdded, setIsAdded] = useState(false);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  return (
    <article 
      className="card-product group"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Category Badge */}
        <span className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm text-xs uppercase tracking-wider px-3 py-1 rounded-full text-muted-foreground">
          {product.category === 'flores' && '🌸 Flores'}
          {product.category === 'cestas' && '🎁 Cestas'}
          {product.category === 'presentes' && '🎀 Presentes'}
        </span>
      </div>

      {/* Product Info */}
      <div className="p-5">
        <h3 className="font-serif text-xl font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {product.description}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary">
            {formatPrice(product.price)}
          </span>

          <button
            onClick={handleAddToCart}
            disabled={isAdded}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium transition-all duration-300 ${
              isAdded
                ? 'bg-secondary text-secondary-foreground'
                : 'bg-primary text-primary-foreground hover:shadow-lg hover:-translate-y-0.5'
            }`}
          >
            {isAdded ? (
              <>
                <Check size={18} />
                Adicionado
              </>
            ) : (
              <>
                <Plus size={18} />
                Adicionar
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
