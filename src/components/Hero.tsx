import { Gift, TreePine } from 'lucide-react';
import heroBg from '@/assets/hero-natal-enviado-desktop.webp.asset.json';
import heroBgMobile from '@/assets/hero-natal-enviado-mobile.webp.asset.json';

const Hero = () => {
  const scrollToProducts = () => {
    const element = document.getElementById('produtos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full flex items-end justify-center overflow-hidden pb-12 sm:pb-20 min-h-[85vh] sm:min-h-0 sm:aspect-[1678/937]">
      {/* Background Image - responsive: vertical art for mobile, wide for desktop */}
      <div className="absolute inset-0">
        <picture>
          <source media="(min-width: 640px)" srcSet={heroBg.url} width={1678} height={937} />
          <img
            src={heroBgMobile.url}
            alt="Vânia Flores — Flores e cestas com decoração natalina delicada"
            className="w-full h-full object-cover object-center"
            width={937}
            height={1678}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-background/10 to-transparent" />
      </div>

      <div aria-hidden="true" data-testid="christmas-effects" className="christmas-effects absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={`snow-${i}`} className="christmas-snow absolute rounded-full" style={{
            left: `${(i * 37 + 3) % 100}%`,
            width: `${3 + i % 4}px`, height: `${3 + i % 4}px`,
            animationDuration: `${11 + i % 8}s`, animationDelay: `${-i * 1.7}s`,
          }} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <span key={`star-${i}`} className="christmas-star absolute" style={{
            left: `${(i * 29 + 7) % 100}%`, top: `${8 + (i * 17) % 78}%`,
            fontSize: `${14 + i % 3 * 5}px`, animationDelay: `${-i * 0.6}s`,
          }}>✦</span>
        ))}
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        <h1 className="sr-only">Vânia Flores — Buquês, Cestas e Arranjos Florais em Guarulhos/SP</h1>

        <p className="christmas-hero-message fade-in">
          <TreePine size={20} />
          Feliz Natal
          <Gift size={19} />
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center fade-in">
          <button
            onClick={scrollToProducts}
            className="btn-primary text-lg shadow-xl"
          >
            Ver Produtos
          </button>
          <a
            href="https://wa.me/5511974778870"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline text-lg bg-background/50 backdrop-blur-sm"
          >
            Fale Conosco
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
