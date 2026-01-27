import { useState } from 'react';
import { ShoppingBag, Menu, X, Instagram, Phone } from 'lucide-react';
import { useCartContext } from '@/contexts/CartContext';

const Header = () => {
  const { itemCount, openCart } = useCartContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <span className="text-3xl">🌸</span>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary">
              Vânia Flores
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => scrollToSection('produtos')} 
              className="nav-link"
            >
              Produtos
            </button>
            <button 
              onClick={() => scrollToSection('contato')} 
              className="nav-link"
            >
              Contato
            </button>
            <a 
              href="https://instagram.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-foreground hover:text-primary transition-colors"
            >
              <Instagram size={20} />
            </a>
          </nav>

          {/* Cart & Mobile Menu */}
          <div className="flex items-center gap-4">
            <button
              onClick={openCart}
              className="relative p-2 hover:bg-accent rounded-full transition-colors"
              aria-label="Abrir carrinho"
            >
              <ShoppingBag size={24} className="text-foreground" />
              {itemCount > 0 && (
                <span className="badge-cart">{itemCount}</span>
              )}
            </button>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 hover:bg-accent rounded-full transition-colors"
              aria-label="Menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <nav className="md:hidden pb-4 fade-in">
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => scrollToSection('produtos')} 
                className="text-left py-2 text-lg font-medium hover:text-primary transition-colors"
              >
                Produtos
              </button>
              <button 
                onClick={() => scrollToSection('contato')} 
                className="text-left py-2 text-lg font-medium hover:text-primary transition-colors"
              >
                Contato
              </button>
              <div className="flex items-center gap-4 py-2">
                <a 
                  href="https://instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
                >
                  <Instagram size={20} />
                  Instagram
                </a>
                <a 
                  href="https://wa.me/5511999999999" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
                >
                  <Phone size={20} />
                  WhatsApp
                </a>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
