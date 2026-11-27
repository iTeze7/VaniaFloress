import { Sparkles } from 'lucide-react';

const tickerItems = ['Black Friday', 'Ofertas Especiais', 'Vânia Flores'];

const TickerGroup = () => (
  <div className="black-friday-ticker__group">
    {Array.from({ length: 3 }, (_, repetition) =>
      tickerItems.map((item) => (
        <span className="black-friday-ticker__item" key={`${repetition}-${item}`}>
          <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>{item}</span>
        </span>
      )),
    )}
  </div>
);

const BlackFridayTicker = () => {
  const showOffers = () => {
    window.dispatchEvent(new CustomEvent('filterCategory', { detail: 'promocoes' }));
    document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="black-friday-ticker-wrapper" aria-label="Campanha Black Friday">
      <div className="container mx-auto px-4 pt-4">
        <button
          type="button"
          className="black-friday-ticker"
          onClick={showOffers}
          aria-label="Ver ofertas Black Friday"
        >
          <div className="black-friday-ticker__track" aria-hidden="true">
            <TickerGroup />
            <TickerGroup />
          </div>
        </button>
      </div>
    </section>
  );
};

export default BlackFridayTicker;
