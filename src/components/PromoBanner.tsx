import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from '@/components/ui/carousel';

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: string;
}

const banners: Banner[] = [
  {
    id: 1,
    title: 'Entrega Expressa',
    subtitle: 'Receba suas flores no mesmo dia!',
    emoji: '🚀',
    gradient: 'from-primary/90 to-primary/70',
  },
  {
    id: 2,
    title: 'Frete Grátis',
    subtitle: 'Em pedidos acima de R$ 150',
    emoji: '🎁',
    gradient: 'from-secondary/90 to-secondary/70',
  },
  {
    id: 3,
    title: '10% OFF',
    subtitle: 'Na primeira compra com o cupom FLORES10',
    emoji: '💐',
    gradient: 'from-accent/90 to-accent/70',
  },
  {
    id: 4,
    title: 'Personalização Grátis',
    subtitle: 'Cartão com mensagem especial incluso',
    emoji: '💌',
    gradient: 'from-muted/90 to-muted/70',
  },
];

const PromoBanner = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;

    setCurrent(api.selectedScrollSnap());

    api.on('select', () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  // Auto-play
  useEffect(() => {
    if (!api) return;

    const interval = setInterval(() => {
      api.scrollNext();
    }, 4000);

    return () => clearInterval(interval);
  }, [api]);

  return (
    <div className="bg-card border-b border-border">
      <div className="container mx-auto">
        <Carousel
          setApi={setApi}
          opts={{
            loop: true,
            align: 'center',
          }}
          className="w-full"
        >
          <CarouselContent>
            {banners.map((banner) => (
              <CarouselItem key={banner.id}>
                <div
                  className={`flex items-center justify-center gap-3 py-3 px-4 text-center bg-gradient-to-r ${banner.gradient}`}
                >
                  <span className="text-2xl">{banner.emoji}</span>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                    <span className="font-bold text-foreground">{banner.title}</span>
                    <span className="text-sm text-muted-foreground">{banner.subtitle}</span>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Navigation Dots */}
          <div className="flex justify-center gap-2 py-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  current === index
                    ? 'bg-primary w-6'
                    : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                }`}
                aria-label={`Ir para banner ${index + 1}`}
              />
            ))}
          </div>
        </Carousel>
      </div>
    </div>
  );
};

export default PromoBanner;
