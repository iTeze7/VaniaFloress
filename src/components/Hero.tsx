import heroBg from '@/assets/hero-black-friday-desktop.webp.asset.json';
import heroBgMobile from '@/assets/hero-black-friday-mobile.webp.asset.json';

const Hero = () => {
  const scrollToOffers = () => {
    window.dispatchEvent(new CustomEvent('filterCategory', { detail: 'promocoes' }));
    document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative w-full flex items-end justify-center overflow-hidden pb-12 sm:pb-20 min-h-[85vh] sm:min-h-[80vh] lg:min-h-[calc(100vh-8.5rem)]">
      <div className="absolute inset-0">
        <picture>
          <source
            media="(min-width: 640px)"
            srcSet={heroBg.url}
            width={1679}
            height={937}
          />
          <img
            src={heroBgMobile.url}
            alt="Vânia Flores — Black Friday com ofertas especiais em flores e cestas"
            className="w-full h-full object-cover object-center"
            width={937}
            height={1679}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-background/10 to-transparent" />
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        <h1 className="sr-only">Vânia Flores — Buquês, Cestas e Arranjos Florais em Guarulhos/SP</h1>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center fade-in">
          <button
            onClick={scrollToOffers}
            className="btn-primary text-lg shadow-xl"
          >
            Ver Ofertas Black Friday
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
