import { Plus, Check, Eye, Package } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product } from '@/data/products';
import { useCartContext } from '@/contexts/CartContext';

interface ProductCardProps {
  product: Product;
  index: number;
  stock?: number;
  isPromotional?: boolean;
  promotionalLabel?: string | null;
}

const ProductCard = ({ product, index, stock, isPromotional, promotionalLabel }: ProductCardProps) => {
  const { addItem } = useCartContext();
  const [isAdded, setIsAdded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), index * 100);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [index]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const isOutOfStock = stock !== undefined && stock <= 0;

  const handleViewDetails = () => {
    navigate(`/produto/${product.id}`);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const isCommemorative = product.category === 'datas-comemorativas';

  return (
    <article 
      ref={cardRef}
      className={`card-product group cursor-pointer transition-all duration-700 ${
        isVisible 
          ? 'opacity-100 translate-y-0' 
          : 'opacity-0 translate-y-8'
      } ${isPromotional ? 'ring-2 ring-red-400/60 shadow-lg shadow-red-200/30' : ''} ${
        isCommemorative && !isPromotional ? 'ring-2 ring-purple-400/70 shadow-lg shadow-purple-300/40' : ''
      }`}
      onClick={handleViewDetails}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${
            isOutOfStock ? 'grayscale' : ''
          }`}
          loading="lazy"
        />
        
        {/* Category Badge */}
        <span className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm text-xs uppercase tracking-wider px-3 py-1 rounded-full text-muted-foreground">
          {product.category === 'flores' && '🌸 Flores'}
          {product.category === 'cestas' && '🎁 Cestas'}
          {product.category === 'arranjos' && '🎀 Arranjos'}
          {product.category === 'datas-comemorativas' && '🎉 Datas'}
        </span>

        {/* Commemorative Date Badge */}
        {isCommemorative && !isPromotional && (
          <div className="absolute top-3 right-3 z-10">
            <div className="relative">
              <div className="bg-gradient-to-r from-purple-700 via-purple-500 to-violet-500 text-white text-xs font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-xl animate-bounce">
                🎉 Data Especial
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-700 via-purple-500 to-violet-500 rounded-full blur-md opacity-50 animate-pulse" />
            </div>
          </div>
        )}

        {/* Special Tag Badge */}
        {product.tag && !isPromotional && !isCommemorative && (
          <span className="absolute top-4 right-4 bg-pink-500 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg animate-pulse">
            💐 {product.tag}
          </span>
        )}

        {/* Promotional Badge */}
        {isPromotional && (
          <div className="absolute top-3 right-3 z-10">
            <div className="relative">
              <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-xl animate-bounce">
                🔥 {promotionalLabel || 'PROMOÇÃO'}
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-orange-500 rounded-full blur-md opacity-40 animate-pulse" />
            </div>
          </div>
        )}

        {/* View Details Overlay */}
        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="bg-card/95 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
            <Eye size={16} />
            Ver detalhes
          </span>
        </div>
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
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-bold text-primary">
              {formatPrice(product.price)}
            </span>
            
            {stock !== undefined && (
              <div className={`flex items-center gap-1 text-xs ${
                stock === 0
                  ? 'text-destructive'
                  : stock <= 5
                    ? 'text-yellow-600'
                    : 'text-muted-foreground'
              }`}>
                <Package size={12} />
                <span>
                  {stock === 0 
                    ? 'Esgotado' 
                    : stock <= 5 
                      ? `Apenas ${stock} em estoque`
                      : `${stock} em estoque`
                  }
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isAdded || stock === 0}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium transition-all duration-300 ${
              isAdded
                ? 'bg-secondary text-secondary-foreground'
                : stock === 0
                  ? 'bg-muted text-muted-foreground cursor-not-allowed'
                  : 'bg-primary text-primary-foreground hover:shadow-lg hover:-translate-y-0.5'
            }`}
          >
            {isAdded ? (
              <>
                <Check size={18} />
                Adicionado
              </>
            ) : stock === 0 ? (
              <>Esgotado</>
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
