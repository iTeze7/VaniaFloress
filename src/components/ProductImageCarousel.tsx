import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductImageCarouselProps {
  images: string[];
  alt: string;
  /** Extra content rendered on top of the image (badges, etc.) */
  children?: React.ReactNode;
}

const ProductImageCarousel = ({ images, alt, children }: ProductImageCarouselProps) => {
  const safeImages = images.filter(Boolean);
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    setIndex(0);
  }, [safeImages.join('|')]);

  const total = safeImages.length;
  const hasMultiple = total > 1;

  const goTo = (next: number) => {
    if (total === 0) return;
    setIndex(((next % total) + total) % total);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    // Ignore mostly-vertical gestures so page scroll stays natural
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    goTo(index + (dx < 0 ? 1 : -1));
  };

  if (total === 0) {
    return (
      <div className="aspect-square rounded-2xl overflow-hidden bg-muted relative">
        <img src="/placeholder.svg" alt={alt} className="w-full h-full object-cover" />
        {children}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className="aspect-square rounded-2xl overflow-hidden bg-muted relative select-none touch-pan-y"
        onTouchStart={hasMultiple ? handleTouchStart : undefined}
        onTouchEnd={hasMultiple ? handleTouchEnd : undefined}
      >
        <div
          className="flex h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {safeImages.map((src, i) => (
            <img
              key={`${src}-${i}`}
              src={src}
              alt={total > 1 ? `${alt} - foto ${i + 1}` : alt}
              draggable={false}
              className="w-full h-full object-cover shrink-0 pointer-events-none"
            />
          ))}
        </div>

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-card transition-all hover:scale-110"
              aria-label="Imagem anterior"
            >
              <ChevronLeft size={24} className="text-foreground" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-card/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-card transition-all hover:scale-110"
              aria-label="Próxima imagem"
            >
              <ChevronRight size={24} className="text-foreground" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
              {safeImages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Ir para imagem ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? 'w-6 bg-primary' : 'w-2 bg-card/80'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {children}
      </div>

      {hasMultiple && (
        <div className="flex gap-3">
          {safeImages.map((src, i) => (
            <button
              key={`${src}-thumb-${i}`}
              type="button"
              onClick={() => goTo(i)}
              className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                i === index ? 'border-primary scale-105' : 'border-border opacity-70 hover:opacity-100'
              }`}
              aria-label={`Ver imagem ${i + 1}`}
            >
              <img src={src} alt={`${alt} miniatura ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductImageCarousel;
