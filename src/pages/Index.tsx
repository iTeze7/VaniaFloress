import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import WhyChooseUs from '@/components/WhyChooseUs';
import FAQ from '@/components/FAQ';
import Cart from '@/components/Cart';
import Footer from '@/components/Footer';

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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <ProductGrid />
        <WhyChooseUs />
        <FAQ />
      </main>
      <Footer />
      <Cart />
    </div>
  );
};

export default Index;
