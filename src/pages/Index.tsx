import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ChristmasAtmosphere from '@/components/ChristmasAtmosphere';
import ChristmasGreeting from '@/components/ChristmasGreeting';
import ChristmasGreenery from '@/components/ChristmasGreenery';
import ProductGrid from '@/components/ProductGrid';
import WhyChooseUs from '@/components/WhyChooseUs';
import FAQ, { faqs } from '@/components/FAQ';
import Cart from '@/components/Cart';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const status = params.get('mp_status') || params.get('status');
    const orderId = params.get('order_id');

    if (status && orderId) {
      navigate(`/checkout?status=${encodeURIComponent(status)}&order_id=${encodeURIComponent(orderId)}`, { replace: true });
    }
  }, [location.search, navigate]);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="christmas-site min-h-screen flex flex-col">
      <SEO
        title="Vânia Flores | Floricultura & Presentes em Guarulhos/SP"
        description="Floricultura em Guarulhos/SP: buquês artesanais, cestas de presentes e arranjos florais com flores frescas. Entrega no mesmo dia, PIX e cartão."
        path="/"
        jsonLd={faqJsonLd}
      />
      <ChristmasAtmosphere />
      <Header />
      <main className="christmas-main flex-1">
        <Hero />
        <ChristmasGreeting />
        <ChristmasGreenery />
        <ProductGrid />
        <ChristmasGreenery />
        <WhyChooseUs />
        <FAQ />
        <ChristmasGreenery />
      </main>
      <Footer />
      <Cart />
    </div>
  );
};

export default Index;
