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
        className="absolute inset-0 bg-cover bg-[center_20%] bg-no-repeat"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        {/* Overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/30 to-background/80" />
      </div>

      <div className="container mx-auto px-4 pt-20 text-center relative z-10">
        <div className="max-w-4xl mx-auto fade-in">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 leading-tight text-foreground drop-shadow-lg">
            Flores que transformam <br />
            <span className="gradient-text italic">sentimentos</span> em momentos <br />
            <span className="gradient-text italic">inesquecíveis</span>
          </h1>
          
          <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto mb-10 leading-relaxed">
            Cada arranjo é feito com amor e dedicação para tornar seus momentos ainda mais especiais. Entrega rápida no bairro!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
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
      </div>
    </section>
  );
};

export default Hero;
