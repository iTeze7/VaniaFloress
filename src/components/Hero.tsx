import { Heart } from 'lucide-react';
import heroBg from '@/assets/hero-bg-desktop.jpg';
import heroBgMobile from '@/assets/hero-bg-mobile.jpg';
import FloatingHearts from './FloatingHearts';

const Hero = () => {
  const scrollToProducts = () => {
    const element = document.getElementById('produtos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full flex items-end justify-center overflow-hidden pb-12 sm:pb-20 min-h-[85vh] sm:min-h-[80vh] lg:min-h-screen">
      {/* Background Image - responsive: vertical art for mobile, wide for desktop */}
      <div className="absolute inset-0">
        <picture>
          <source media="(min-width: 640px)" srcSet={heroBg} />
          <img
            src={heroBgMobile}
            alt="Vânia Flores - Buquês e arranjos florais"
            className="w-full h-full object-cover object-center"
            width={1920}
            height={1080}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-background/10 to-rose-500/10" />
      </div>

      {/* Romantic floating hearts overlay */}
      <FloatingHearts count={18} />

      <div className="container mx-auto px-4 text-center relative z-10">
        <h1 className="sr-only">Vânia Flores — Buquês, Cestas e Arranjos Florais em Guarulhos/SP</h1>

        {/* Valentine's Day badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-5 rounded-full bg-gradient-romantic text-white text-sm font-semibold shadow-romantic">
          <Heart size={16} className="fill-current animate-heart-beat" />
          <span>Coleção Dia dos Namorados</span>
          <Heart size={16} className="fill-current animate-heart-beat" />
        </div>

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

