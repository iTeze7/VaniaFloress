import Header from '@/components/Header';
import PromoBanner from '@/components/PromoBanner';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import WhyChooseUs from '@/components/WhyChooseUs';
import FAQ from '@/components/FAQ';
import Cart from '@/components/Cart';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <PromoBanner />
      <Header />
      <main className="flex-1">
        <Hero />
        <ProductGrid />
        <WhyChooseUs />
        <FAQ />
      </main>
      <Footer />
      <Cart />
      <WhatsAppFloat />
    </div>
  );
};

export default Index;
