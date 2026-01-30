import { ArrowDown } from 'lucide-react';
import heroBg from '@/assets/hero-bg.jpg';

const Hero = () => {
  const scrollToProducts = () => {
    const element = document.getElementById('produtos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        {/* Overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background/80" />
      </div>

      <div className="container mx-auto px-4 pt-20 text-center relative z-10">
        <div className="max-w-4xl mx-auto fade-in">
          <span className="inline-block text-sm md:text-base uppercase tracking-[0.3em] text-foreground/80 mb-6 bg-background/30 backdrop-blur-sm px-4 py-2 rounded-full">
            Floricultura & Presentes
          </span>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold mb-6 leading-tight text-foreground drop-shadow-lg">
            Flores que <br />
            <span className="gradient-text">Encantam</span>
          </h1>
          
          <p className="text-lg md:text-xl text-foreground/90 max-w-2xl mx-auto mb-10 leading-relaxed drop-shadow-md bg-background/20 backdrop-blur-sm rounded-xl p-4">
            Transformamos momentos especiais em lembranças inesquecíveis. 
            Buquês artesanais, cestas de presentes e arranjos florais feitos com amor.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={scrollToProducts}
              className="btn-primary text-lg shadow-xl"
            >
              Ver Produtos
            </button>
            <a 
              href="https://wa.me/5511999999999" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-outline text-lg bg-background/50 backdrop-blur-sm"
            >
              Fale Conosco
            </a>
          </div>
        </div>

        {/* Scroll Indicator */}
        <button 
          onClick={scrollToProducts}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-primary opacity-80 hover:opacity-100 transition-opacity bg-background/50 backdrop-blur-sm rounded-full p-2"
          aria-label="Rolar para produtos"
        >
          <ArrowDown size={32} />
        </button>
      </div>
    </section>
  );
};

export default Hero;
