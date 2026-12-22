import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Heart, Check, Package, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProductById, ColorVariant, Product } from '@/data/products';
import { supabase } from '@/integrations/supabase/client';
import { resolveProductImage } from '@/utils/productImages';
import { useCartContext } from '@/contexts/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Cart from '@/components/Cart';
import ProductImageCarousel from '@/components/ProductImageCarousel';
import SEO from '@/components/SEO';
import { toast } from 'sonner';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, openCart, canAddItem } = useCartContext();

  const staticProduct = id ? getProductById(Number(id)) : undefined;
  const [dbProduct, setDbProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stock, setStock] = useState<number | undefined>(undefined);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('id', Number(id))
        .maybeSingle();

      if (data?.is_active === false) {
        setDbProduct(null);
        setStock(undefined);
        setIsLoading(false);
        return;
      }

      if (data) {
        const dbCharacteristics = (data as any).characteristics as string[] | null | undefined;
        const dbGallery = ((data as any).image_urls as string[] | null | undefined)?.filter(Boolean) || [];
        const mainImage = resolveProductImage(data.image_url) || staticProduct?.image || '/placeholder.svg';
        const gallery = dbGallery.length > 0
          ? dbGallery.slice(0, 3).map(resolveProductImage)
          : [mainImage];

        setDbProduct({
          id: data.id,
          name: data.name,
          description: data.description,
          price: data.price,
          image: mainImage,
          images: gallery,
          category: data.category as 'flores' | 'cestas' | 'arranjos',
          characteristics: dbCharacteristics && dbCharacteristics.length > 0
            ? dbCharacteristics
            : (staticProduct?.characteristics || []),
          care: data.care && data.care.length > 0 ? data.care : (staticProduct?.care || []),
          preOrderNotice: staticProduct?.preOrderNotice,
          colorVariants: staticProduct?.colorVariants,
        });
        setStock(data.stock);
      } else {
        setDbProduct(null);
        setStock(undefined);
      }

      setIsLoading(false);
    };

    fetchProduct();
    window.addEventListener('focus', fetchProduct);
    return () => window.removeEventListener('focus', fetchProduct);
  }, [id, staticProduct]);

  const product = dbProduct;
  
  const [selectedColor, setSelectedColor] = useState<string>('');

  useEffect(() => {
    setSelectedColor(product?.colorVariants?.[0]?.color || '');
  }, [product?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center pt-28">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center pt-28">
          <div className="text-center">
            <span className="text-6xl mb-4 block">🌷</span>
            <h1 className="text-2xl font-serif font-bold mb-4">Produto não encontrado</h1>
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              Voltar para a loja
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const hasColorVariants = product.colorVariants && product.colorVariants.length > 1;
  
  const getCurrentVariant = (): ColorVariant | undefined => {
    return product.colorVariants?.find(v => v.color === selectedColor);
  };

  const currentImage = hasColorVariants && selectedColor 
    ? getCurrentVariant()?.image || product.image 
    : product.image;

  const handlePrevColor = () => {
    if (!product.colorVariants) return;
    const currentIndex = product.colorVariants.findIndex(v => v.color === selectedColor);
    const prevIndex = currentIndex <= 0 ? product.colorVariants.length - 1 : currentIndex - 1;
    setSelectedColor(product.colorVariants[prevIndex].color);
  };

  const handleNextColor = () => {
    if (!product.colorVariants) return;
    const currentIndex = product.colorVariants.findIndex(v => v.color === selectedColor);
    const nextIndex = currentIndex >= product.colorVariants.length - 1 ? 0 : currentIndex + 1;
    setSelectedColor(product.colorVariants[nextIndex].color);
  };

  const handleAddToCart = async () => {
    const colorLabel = hasColorVariants ? getCurrentVariant()?.colorLabel : undefined;
    const added = await addItem({
      id: product.id,
      name: colorLabel ? `${product.name} (${colorLabel})` : product.name,
      price: product.price,
      image: currentImage,
      variant: colorLabel || undefined,
    });
    if (!added) return;
    toast.success('Produto adicionado ao carrinho!', {
      description: colorLabel ? `${product.name} - ${colorLabel}` : product.name,
      action: {
        label: 'Ver carrinho',
        onClick: openCart,
      },
    });
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title={`${product.name} | Vânia Flores`}
        description={(product.description || product.name).slice(0, 155)}
        path={`/produto/${product.id}`}
        ogType="product"
        image={currentImage}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.description,
          image: currentImage,
          offers: {
            '@type': 'Offer',
            price: product.price,
            priceCurrency: 'BRL',
            availability: stock !== undefined && stock <= 0
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
            url: `https://yuvwyuvuwevifwe.lovable.app/produto/${product.id}`,
          },
        }}
      />
      <Header />
      <main className="flex-1 pt-32 pb-12">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft size={20} />
            Voltar para produtos
          </button>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {/* Image */}
            <div className="relative">
              {hasColorVariants ? (
                <div className="aspect-square rounded-2xl overflow-hidden bg-muted relative group">
                  <img
                    src={currentImage}
                    alt={product.name}
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                  <button
                    onClick={handlePrevColor}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-card transition-all hover:scale-110"
                    aria-label="Cor anterior"
                  >
                    <ChevronLeft size={24} className="text-foreground" />
                  </button>
                  <button
                    onClick={handleNextColor}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-card transition-all hover:scale-110"
                    aria-label="Próxima cor"
                  >
                    <ChevronRight size={24} className="text-foreground" />
                  </button>
                </div>
              ) : (
                <ProductImageCarousel
                  images={product.images && product.images.length > 0 ? product.images : [product.image]}
                  alt={product.name}
                />
              )}
              <div className="absolute top-4 left-4 z-10 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                {product.category === 'flores' ? '🌸 Flores' : product.category === 'cestas' ? '🎁 Cestas' : '🎀 Presentes'}
              </div>
            </div>

            {/* Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
                  {product.name}
                </h1>
                <p className="text-muted-foreground text-lg">
                  {product.description}
                </p>
              </div>

              {/* Pre-order Notice */}
              {product.preOrderNotice && (
                <div className="bg-accent border border-primary/20 rounded-lg px-4 py-2 flex items-center gap-2">
                  <span className="text-primary text-lg">⏰</span>
                  <span className="text-foreground font-medium text-sm">
                    {product.preOrderNotice}
                  </span>
                </div>
              )}

              <div className="text-4xl font-bold text-primary">
                {formatPrice(product.price)}
              </div>

              {/* Characteristics */}
              <div className="bg-muted/50 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <Package className="text-primary" size={20} />
                  Composto por
                </div>
                <ul className="space-y-2">
                  {product.characteristics.map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="text-primary mt-0.5 shrink-0" size={18} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Color Selector */}
              {hasColorVariants && (
                <div className="space-y-3">
                  <div className="text-lg font-semibold">Escolha a cor:</div>
                  <div className="flex gap-3">
                    {product.colorVariants?.map((variant) => (
                      <button
                        key={variant.color}
                        onClick={() => setSelectedColor(variant.color)}
                        className={`px-4 py-2 rounded-full font-medium transition-all duration-200 ${
                          selectedColor === variant.color
                            ? 'bg-primary text-primary-foreground shadow-lg scale-105'
                            : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        }`}
                      >
                        {variant.colorLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Add to cart button */}
              <button
                onClick={handleAddToCart}
                disabled={stock === undefined || stock <= 0 || !canAddItem(product.id, stock)}
                className={`w-full flex items-center justify-center gap-3 text-lg py-4 rounded-full font-medium transition-all ${
                  stock !== undefined && stock <= 0
                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                <ShoppingBag size={22} />
                {stock !== undefined && stock <= 0 ? 'Produto Esgotado' : 'Adicionar ao Carrinho'}
              </button>
            </div>
          </div>

          {/* Care Instructions */}
          <div className="mt-12 bg-card border border-border rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <Heart className="text-primary" size={24} />
              <h2 className="text-2xl font-serif font-bold">Cuidados Especiais</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {product.care.map((instruction, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 bg-muted/50 rounded-xl"
                >
                  <Check className="text-primary mt-0.5 shrink-0" size={18} />
                  <span>{instruction}</span>
                </div>
              ))}
            </div>

            {/* Natural Flowers Disclaimer */}
            <div className="mt-6 p-4 bg-primary/10 border border-primary/20 rounded-xl">
              <p className="text-sm text-muted-foreground italic leading-relaxed">
                <span className="font-semibold text-foreground not-italic">⚠️ Aviso importante:</span>{' '}
                Informamos que, por se tratarem de flores naturais, os itens podem apresentar pequenas variações de cor, tonalidade e tamanho, conforme a disponibilidade do dia. Tais variações não comprometem a qualidade, a beleza ou a harmonia das flores.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <Cart />
    </div>
  );
};

export default ProductDetails;
