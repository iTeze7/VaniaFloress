import heroBg from '@/assets/hero-bg-2.jpg';

const Hero = () => {
  const scrollToProducts = () => {
    const element = document.getElementById('produtos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-[80vh] sm:min-h-screen flex items-end justify-center overflow-hidden pb-20">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroBg}
          alt="Vânia Flores - Buquês e arranjos florais"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={1080}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        <h1 className="sr-only">Vânia Flores — Buquês, Cestas e Arranjos Florais em Guarulhos/SP</h1>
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
