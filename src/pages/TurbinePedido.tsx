import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Cart from '@/components/Cart';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import SEO from '@/components/SEO';
import { extraProducts, ExtraProduct, ExtraVariant } from '@/data/extras';
import { useCartContext } from '@/contexts/CartContext';
import { supabase } from '@/integrations/supabase/client';
import { resolveProductImage } from '@/utils/productImages';
import { Plus, Check, ArrowLeft, Package } from 'lucide-react';

type ExtraCategory = 'todos' | 'pelucias' | 'chocolates';

const TurbinePedido = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = (searchParams.get('categoria') as ExtraCategory) || 'todos';
  const [activeCategory, setActiveCategory] = useState<ExtraCategory>(initialCategory);
  const navigate = useNavigate();
  const { addItem, canAddItem } = useCartContext();
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const [selectedVariants, setSelectedVariants] = useState<Record<number, ExtraVariant>>({});
  const [dbProducts, setDbProducts] = useState<ExtraProduct[]>([]);
  const [stockData, setStockData] = useState<Record<number, number>>({});

  useEffect(() => {
    const categoria = searchParams.get('categoria') as ExtraCategory;
    if (categoria && ['todos', 'pelucias', 'chocolates'].includes(categoria)) {
      setActiveCategory(categoria);
    }
  }, [searchParams]);

  // Fetch products from DB for pelucias/chocolates categories
  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .in('category', ['pelucias', 'chocolates'])
        .eq('is_active', true);

      if (!error && data) {
        const stockMap: Record<number, number> = {};
        const staticMap = new Map(extraProducts.map(p => [p.id, p]));

        const merged: ExtraProduct[] = data.map(p => {
          stockMap[p.id] = p.stock;
          const staticProduct = staticMap.get(p.id);

          return {
            id: p.id,
            name: p.name,
            description: p.description,
            price: p.price,
            image: resolveProductImage(p.image_url) || staticProduct?.image || '/placeholder.svg',
            category: p.category as 'pelucias' | 'chocolates',
            characteristics: (p.characteristics && p.characteristics.length > 0)
              ? p.characteristics
              : (staticProduct?.characteristics || []),
            variants: staticProduct?.variants,
          };
        });

        setDbProducts(merged);
        setStockData(stockMap);
      }
    };

    fetchProducts();
    window.addEventListener('focus', fetchProducts);

    // Realtime updates
    const channel = supabase
      .channel('turbine-products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts();
      })
      .subscribe();

    return () => { window.removeEventListener('focus', fetchProducts); supabase.removeChannel(channel); };
  }, []);

  const categories: { id: ExtraCategory; label: string; emoji: string }[] = [
    { id: 'todos', label: 'Todos', emoji: '✨' },
    { id: 'pelucias', label: 'Pelúcias', emoji: '🧸' },
    { id: 'chocolates', label: 'Chocolates', emoji: '🍫' },
  ];

  const filteredProducts = dbProducts
    .filter(p => activeCategory === 'todos' || p.category === activeCategory)
    .sort((a, b) => {
      const aStock = stockData[a.id] ?? 0;
      const bStock = stockData[b.id] ?? 0;
      const aIn = aStock > 0 ? 1 : 0;
      const bIn = bStock > 0 ? 1 : 0;
      return bIn - aIn;
    });

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleAddToCart = async (product: ExtraProduct) => {
    const variant = selectedVariants[product.id];
    const itemKey = variant ? `${product.id}-${variant.id}` : `${product.id}`;
    
    const added = await addItem({
      id: product.id,
      name: variant ? `${product.name} - ${variant.name}` : product.name,
      price: product.price,
      image: variant ? variant.image : product.image,
      variant: variant?.name,
    });
    
    if (!added) return;
    setAddedItems(prev => ({ ...prev, [itemKey]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [itemKey]: false }));
    }, 1500);
  };

  const handleSelectVariant = (productId: number, variant: ExtraVariant) => {
    setSelectedVariants(prev => ({ ...prev, [productId]: variant }));
  };

  const getItemKey = (product: ExtraProduct) => {
    const variant = selectedVariants[product.id];
    return variant ? `${product.id}-${variant.id}` : `${product.id}`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="Turbine seu Pedido — Pelúcias e Chocolates | Vânia Flores"
        description="Complete seu presente com pelúcias fofas e chocolates especiais. Adicione ao seu buquê ou cesta e turbine seu pedido na Vânia Flores."
        path="/turbine-seu-pedido"
      />
      <Header />
      <main className="flex-1 pt-32">
        <div className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft size={20} />
            Voltar para produtos
          </button>

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4">
              Turbine seu <span className="gradient-text">Pedido</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Complete seu presente com pelúcias e chocolates especiais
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
            {filteredProducts.map((product) => {
              const itemKey = getItemKey(product);
              const isAdded = addedItems[itemKey];
              const selectedVariant = selectedVariants[product.id];
              const displayImage = selectedVariant ? selectedVariant.image : product.image;
              const stock = stockData[product.id];
              const isOutOfStock = stock !== undefined && stock <= 0;

              return (
                <article key={product.id} className="card-product group">
                  {/* Product Image */}
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={displayImage}
                      alt={product.name}
                      className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${
                        isOutOfStock ? 'grayscale' : ''
                      }`}
                      loading="lazy"
                    />
                    
                    {/* Category Badge */}
                    <span className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm text-xs uppercase tracking-wider px-3 py-1 rounded-full text-muted-foreground">
                      {product.category === 'pelucias' && '🧸 Pelúcia'}
                      {product.category === 'chocolates' && '🍫 Chocolate'}
                    </span>
                  </div>

                  {/* Product Info */}
                  <div className="p-5">
                    <h2 className="font-serif text-xl font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
                      {product.name}
                    </h2>
                    
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {product.description}
                    </p>

                    {/* Characteristics */}
                    {product.characteristics && product.characteristics.length > 0 && (
                      <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                        {product.characteristics.map((char, idx) => (
                          <li key={idx}>• {char}</li>
                        ))}
                      </ul>
                    )}

                    {/* Variants Selection */}
                    {product.variants && (
                      <div className="mb-4">
                        <p className="text-sm font-medium mb-2">Escolha a cor:</p>
                        <div className="flex gap-2">
                          {product.variants.map((variant) => (
                            <button
                              key={variant.id}
                              onClick={() => handleSelectVariant(product.id, variant)}
                              className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm transition-all ${
                                selectedVariant?.id === variant.id
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted text-muted-foreground hover:bg-accent'
                              }`}
                            >
                              <span className={`w-3 h-3 rounded-full ${
                                variant.color === 'azul' ? 'bg-blue-500' : 'bg-pink-400'
                              }`} />
                              {variant.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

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
                              {stock === 0 ? 'Esgotado' : stock <= 5 ? `Apenas ${stock}` : `${stock} em estoque`}
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={isAdded || isOutOfStock || !canAddItem(product.id, stock) || (product.variants && !selectedVariant)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium transition-all duration-300 ${
                          isAdded
                            ? 'bg-secondary text-secondary-foreground'
                            : isOutOfStock
                            ? 'bg-muted text-muted-foreground cursor-not-allowed'
                            : product.variants && !selectedVariant
                            ? 'bg-muted text-muted-foreground cursor-not-allowed'
                            : 'bg-primary text-primary-foreground hover:shadow-lg hover:-translate-y-0.5'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check size={18} />
                            Adicionado
                          </>
                        ) : isOutOfStock ? (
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
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                Nenhum produto encontrado nesta categoria.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Em breve teremos mais opções para você!
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <Cart />
      <WhatsAppFloat />
    </div>
  );
};

export default TurbinePedido;
