import { Gift, Sparkles, Star, TreePine } from 'lucide-react';

const ChristmasGreeting = () => {
  return (
    <section className="christmas-greeting" aria-labelledby="christmas-greeting-title">
      <div className="christmas-garland" aria-hidden="true">
        {Array.from({ length: 15 }, (_, index) => (
          <span key={index} className={`christmas-garland-light christmas-garland-light-${index % 3}`} />
        ))}
      </div>

      <div className="container mx-auto px-4">
        <div className="christmas-greeting-card" data-testid="christmas-greeting">
          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-christmas-gold/30 bg-christmas-gold/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-christmas-green sm:text-sm">
              <Sparkles size={16} className="text-christmas-gold" />
              Uma época de flores, afeto e encontros
              <Sparkles size={16} className="text-christmas-gold" />
            </p>
            <h2 id="christmas-greeting-title" className="font-serif text-5xl font-bold leading-none text-christmas-green sm:text-6xl">
              Feliz <span className="text-christmas-red">Natal!</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Que a magia desta época encha sua casa de amor, flores e momentos inesquecíveis.
              Presenteie quem você ama com um gesto feito especialmente para emocionar.
            </p>

            <div className="mt-8 flex items-end justify-center gap-9 sm:gap-14" aria-hidden="true">
              <Gift className="christmas-decoration-bob h-11 w-11 text-christmas-red sm:h-14 sm:w-14" strokeWidth={1.5} />
              <div className="relative">
                <Star className="absolute -top-5 left-1/2 h-6 w-6 -translate-x-1/2 fill-christmas-gold text-christmas-gold" />
                <TreePine className="christmas-decoration-bob christmas-decoration-delayed h-20 w-20 text-christmas-green sm:h-24 sm:w-24" strokeWidth={1.35} />
              </div>
              <Gift className="christmas-decoration-bob h-12 w-12 text-christmas-gold sm:h-16 sm:w-16" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChristmasGreeting;
