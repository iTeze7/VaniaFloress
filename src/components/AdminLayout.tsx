import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Menu, 
  X, 
  LogOut,
  Home,
  Boxes,
  CalendarDays
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AdminGuard from '@/components/AdminGuard';
import AdminNotifications from '@/components/AdminNotifications';

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { logout, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/produtos', icon: Package, label: 'Produtos' },
    { to: '/admin/vendas', icon: ShoppingCart, label: 'Vendas' },
    { to: '/admin/estoque', icon: Boxes, label: 'Estoque' },
    { to: '/admin/horarios', icon: CalendarDays, label: 'Horários' },
  ];

  return (
    <AdminGuard>
      <div className="min-h-screen bg-muted/30">
        {/* Mobile Header */}
        <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-40 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌸</span>
            <span className="font-serif font-bold text-primary">Admin</span>
          </div>
          <div className="flex items-center gap-1">
            <AdminNotifications />
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-accent rounded-lg"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </header>

        {/* Sidebar */}
        <aside className={`
          fixed top-0 left-0 h-full w-64 bg-card border-r border-border z-50
          transform transition-transform duration-300 lg:translate-x-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          {/* Logo */}
          <div className="h-16 flex items-center gap-2 px-6 border-b border-border">
            <span className="text-2xl">🌸</span>
            <span className="font-serif font-bold text-xl text-primary">Vânia Flores</span>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive 
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-accent text-foreground'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
            <div className="mb-3 px-4 flex items-center justify-between">
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{profile?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{profile?.email}</p>
              </div>
              <div className="hidden lg:block">
                <AdminNotifications />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/')}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-accent hover:bg-accent/80 transition-colors text-sm"
              >
                <Home size={16} />
                Loja
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors text-sm"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-foreground/50 z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
          <Outlet />
        </main>
      </div>
    </AdminGuard>
  );
};

export default AdminLayout;
