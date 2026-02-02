import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Ruler, Palette, Heart, Clock, Check } from 'lucide-react';
import { getProductById } from '@/data/products';
import { useCartContext } from '@/contexts/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Cart from '@/components/Cart';
import { toast } from 'sonner';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, openCart } = useCartContext();

  const product = id ? getProductById(Number(id)) : undefined;

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center pt-20">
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

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    toast.success('Produto adicionado ao carrinho!', {
      description: product.name,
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
      <Header />
      <main className="flex-1 pt-24 pb-12">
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
              <div className="aspect-square rounded-2xl overflow-hidden bg-muted">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute top-4 left-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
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

              <div className="text-4xl font-bold text-primary">
                {formatPrice(product.price)}
              </div>

              {/* Dimensions */}
              <div className="bg-muted/50 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <Ruler className="text-primary" size={20} />
                  Dimensões
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block">Altura</span>
                    <span className="font-medium">{product.dimensions.height}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Largura</span>
                    <span className="font-medium">{product.dimensions.width}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Embalagem</span>
                    <span className="font-medium">{product.dimensions.packaging}</span>
                  </div>
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <Palette className="text-primary" size={20} />
                  Cores disponíveis
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="px-3 py-1.5 bg-accent text-accent-foreground rounded-full text-sm font-medium"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              {/* Validity */}
              <div className="flex items-start gap-3 p-4 bg-primary/10 rounded-xl">
                <Clock className="text-primary mt-0.5" size={20} />
                <div>
                  <span className="font-semibold block">Prazo de validade</span>
                  <span className="text-muted-foreground">{product.validity}</span>
                </div>
              </div>

              {/* Add to cart button */}
              <button
                onClick={handleAddToCart}
                className="w-full btn-primary flex items-center justify-center gap-3 text-lg py-4"
              >
                <ShoppingBag size={22} />
                Adicionar ao Carrinho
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
