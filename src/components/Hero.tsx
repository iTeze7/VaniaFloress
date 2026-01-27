import { ArrowDown } from 'lucide-react';

const Hero = () => {
  const scrollToProducts = () => {
    const element = document.getElementById('produtos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center hero-gradient overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 text-6xl md:text-8xl opacity-20 animate-float">
          🌸
        </div>
        <div className="absolute top-40 right-20 text-5xl md:text-7xl opacity-15 animate-float" style={{ animationDelay: '1s' }}>
          🌹
        </div>
        <div className="absolute bottom-40 left-1/4 text-4xl md:text-6xl opacity-20 animate-float" style={{ animationDelay: '2s' }}>
          🌷
        </div>
        <div className="absolute bottom-20 right-1/3 text-5xl md:text-7xl opacity-15 animate-float" style={{ animationDelay: '0.5s' }}>
          💐
        </div>
      </div>

      <div className="container mx-auto px-4 pt-20 text-center relative z-10">
        <div className="max-w-4xl mx-auto fade-in">
          <span className="inline-block text-sm md:text-base uppercase tracking-[0.3em] text-muted-foreground mb-6">
            Floricultura & Presentes
          </span>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold mb-6 leading-tight">
            Flores que <br />
            <span className="gradient-text">Encantam</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Transformamos momentos especiais em lembranças inesquecíveis. 
            Buquês artesanais, cestas de presentes e arranjos florais feitos com amor.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={scrollToProducts}
              className="btn-primary text-lg"
            >
              Ver Produtos
            </button>
            <a 
              href="https://wa.me/5511999999999" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-outline text-lg"
            >
              Fale Conosco
            </a>
          </div>
        </div>

        {/* Scroll Indicator */}
        <button 
          onClick={scrollToProducts}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-primary opacity-70 hover:opacity-100 transition-opacity"
          aria-label="Rolar para produtos"
        >
          <ArrowDown size={32} />
        </button>
      </div>
    </section>
  );
};

export default Hero;
