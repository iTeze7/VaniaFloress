import { useState, useRef, useEffect } from 'react';
import { ShoppingBag, Menu, X, Search, User, ChevronDown, LogOut, Settings, Sparkles, Heart } from 'lucide-react';
import logoImage from '@/assets/logo.png';
import { useNavigate } from 'react-router-dom';
import { useCartContext } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from '@/hooks/useAdmin';
import { mainCategories } from '@/data/categories';
import AuthModal from './AuthModal';

const Header = () => {
  const { itemCount, openCart } = useCartContext();
  const { profile, isAuthenticated, logout } = useAuth();
  const { isAdmin } = useAdmin();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isTurbineOpen, setIsTurbineOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const profileRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const turbineRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (categoriesRef.current && !categoriesRef.current.contains(event.target as Node)) {
        setIsCategoriesOpen(false);
      }
      if (turbineRef.current && !turbineRef.current.contains(event.target as Node)) {
        setIsTurbineOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Listen for clear search events
  useEffect(() => {
    const handleClearSearch = () => setSearchQuery('');
    window.addEventListener('clearSearch', handleClearSearch);
    return () => window.removeEventListener('clearSearch', handleClearSearch);
  }, []);

  const scrollToProducts = (categoryId?: string) => {
    // Dispatch category filter event
    if (categoryId) {
      window.dispatchEvent(new CustomEvent('filterCategory', { detail: categoryId }));
    }
    
    const element = document.getElementById('produtos');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
    setIsCategoriesOpen(false);
    setIsTurbineOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Dispatch search event to ProductGrid
      window.dispatchEvent(new CustomEvent('searchProducts', { detail: searchQuery }));
      // Scroll to products
      const element = document.getElementById('produtos');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    // Real-time search as user types
    window.dispatchEvent(new CustomEvent('searchProducts', { detail: value }));
  };

  const turbineOptions = [
    { id: 'chocolates', name: 'Chocolates', emoji: '🍫' },
    { id: 'pelucias', name: 'Pelúcias', emoji: '🧸' },
  ];

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
  };

  return (
    <>
      {/* Valentine's Day top ribbon */}
      <div className="fixed top-0 left-0 right-0 z-[60] romantic-ribbon text-xs sm:text-sm font-medium overflow-hidden">
        <div className="container mx-auto px-4 py-1.5 flex items-center justify-center gap-2 text-center">
          <Heart size={14} className="fill-current animate-heart-beat" />
          <span>Especial Dia dos Namorados — surpreenda quem você ama 💖</span>
          <Heart size={14} className="fill-current animate-heart-beat" />
        </div>
      </div>
      <header className="fixed top-[28px] sm:top-[30px] left-0 right-0 z-50 glass-effect border-b border-border">
        <div className="container mx-auto px-4">

          <div className="flex items-center justify-between h-20 gap-4">
            {/* Logo */}
            <a href="/" className="shrink-0">
              <img 
                src={logoImage} 
                alt="Vânia Flores - Flores e Cestas" 
                className="h-14 md:h-16 w-auto"
              />
            </a>

            {/* Search Bar - Desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <input
                  type="text"
                  placeholder="Buscar produtos..."
                  aria-label="Buscar produtos"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-input bg-background/80 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                />
              </div>
            </form>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {/* Categories Dropdown */}
              <div ref={categoriesRef} className="relative">
                <button
                  onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-accent transition-colors text-sm font-medium"
                >
                  Categorias
                  <ChevronDown size={16} className={`transition-transform ${isCategoriesOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isCategoriesOpen && (
                  <div className="absolute top-full left-0 mt-2 bg-card border border-border rounded-xl shadow-xl py-2 min-w-[220px] fade-in">
                    {mainCategories.map((cat) => {
                      const isSpecial = cat.id === 'datas-comemorativas';
                      return (
                        <button
                          key={cat.id}
                          onClick={() => scrollToProducts(cat.id)}
                          className={`flex items-center gap-3 w-full px-4 py-2.5 transition-colors text-left ${
                            isSpecial
                              ? 'bg-gradient-to-r from-rose-600/10 via-pink-500/10 to-red-500/10 hover:from-rose-600/20 hover:via-pink-500/20 hover:to-red-500/20 font-semibold'
                              : 'hover:bg-accent'
                          }`}
                        >
                          <span className={isSpecial ? 'animate-heart-beat' : ''}>{cat.emoji}</span>
                          <span className={isSpecial ? 'text-gradient-romantic font-bold' : ''}>
                            {cat.name}
                          </span>
                          {isSpecial && <Heart size={14} className="ml-auto text-romantic fill-current animate-heart-beat" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>


              {/* Turbine seu Pedido Dropdown */}
              <div ref={turbineRef} className="relative">
                <button
                  onClick={() => setIsTurbineOpen(!isTurbineOpen)}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-accent transition-colors text-sm font-medium"
                >
                  <Sparkles size={16} className="text-primary" />
                  Turbine seu Pedido
                  <ChevronDown size={16} className={`transition-transform ${isTurbineOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isTurbineOpen && (
                  <div className="absolute top-full left-0 mt-2 bg-card border border-border rounded-xl shadow-xl py-2 min-w-[180px] fade-in">
                    {turbineOptions.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => {
                          navigate(`/turbine-seu-pedido?categoria=${option.id}`);
                          setIsTurbineOpen(false);
                        }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-accent transition-colors text-left"
                      >
                        <span>{option.emoji}</span>
                        <span>{option.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Profile / Login */}
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => isAuthenticated ? setIsProfileOpen(!isProfileOpen) : setIsAuthModalOpen(true)}
                  className="flex items-center gap-2 p-2 hover:bg-accent rounded-full transition-colors"
                  aria-label={isAuthenticated ? 'Perfil' : 'Login'}
                >
                  <User size={22} className="text-foreground" />
                  {isAuthenticated && profile && (
                    <span className="hidden md:block text-sm font-medium max-w-[100px] truncate">
                      {profile.name.split(' ')[0]}
                    </span>
                  )}
                </button>

                {isProfileOpen && isAuthenticated && profile && (
                  <div className="absolute top-full right-0 mt-2 bg-card border border-border rounded-xl shadow-xl py-2 min-w-[200px] fade-in">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="font-medium text-foreground truncate">{profile.name}</p>
                      <p className="text-sm text-muted-foreground truncate">{profile.email}</p>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate('/admin');
                        }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-accent transition-colors text-left"
                      >
                        <Settings size={18} />
                        <span>Painel Admin</span>
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-accent transition-colors text-left text-destructive"
                    >
                      <LogOut size={18} />
                      <span>Sair</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Cart */}
              <button
                onClick={openCart}
                className="relative p-2 hover:bg-accent rounded-full transition-colors"
                aria-label="Abrir carrinho"
              >
                <ShoppingBag size={22} className="text-foreground" />
                {itemCount > 0 && (
                  <span className="badge-cart">{itemCount}</span>
                )}
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 hover:bg-accent rounded-full transition-colors"
                aria-label="Menu"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <nav className="lg:hidden pb-4 fade-in">
              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                  <input
                    type="text"
                    placeholder="Buscar produtos..."
                    aria-label="Buscar produtos"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </form>

              {/* Mobile Categories */}
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium px-2">Categorias</p>
                <div className="grid grid-cols-3 gap-2">
                  {mainCategories.filter(c => c.id !== 'datas-comemorativas').map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => scrollToProducts(cat.id)}
                      className="flex flex-col items-center gap-1 p-3 rounded-xl bg-accent/50 hover:bg-accent transition-colors"
                    >
                      <span className="text-2xl">{cat.emoji}</span>
                      <span className="text-xs font-medium">{cat.name}</span>
                    </button>
                  ))}
                </div>
                {/* Dia dos Namorados - destaque especial */}
                <button
                  onClick={() => scrollToProducts('datas-comemorativas')}
                  className="w-full mt-2 flex items-center justify-center gap-2 p-3 rounded-xl bg-gradient-romantic text-white font-bold shadow-romantic hover:shadow-xl transition-all"
                >
                  <Heart size={18} className="fill-current animate-heart-beat" />
                  <span className="text-sm">Dia dos Namorados</span>
                  <Heart size={18} className="fill-current animate-heart-beat" />
                </button>
              </div>

              {/* Mobile Turbine seu Pedido */}
              <div className="space-y-2 mt-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium px-2 flex items-center gap-1">
                  <Sparkles size={12} className="text-primary" />
                  Turbine seu Pedido
                </p>
                <div className="flex flex-wrap gap-2">
                  {turbineOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => {
                        navigate(`/turbine-seu-pedido?categoria=${option.id}`);
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-full bg-accent/50 hover:bg-accent transition-colors text-sm"
                    >
                      <span>{option.emoji}</span>
                      <span>{option.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Auth */}
              {!isAuthenticated && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full mt-4 btn-primary"
                >
                  Entrar / Cadastrar
                </button>
              )}
            </nav>
          )}
        </div>
      </header>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
};

export default Header;
