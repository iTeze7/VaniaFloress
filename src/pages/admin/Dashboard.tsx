import { useEffect, useState } from 'react';
import { 
  BarChart3, 
  ShoppingCart, 
  Package, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  lowStockProducts: number;
}

interface SalesData {
  date: string;
  total: number;
  orders: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    lowStockProducts: 0,
  });
  const [dailySales, setDailySales] = useState<SalesData[]>([]);
  const [weeklySales, setWeeklySales] = useState<SalesData[]>([]);
  const [monthlySales, setMonthlySales] = useState<SalesData[]>([]);
  const [yearlySales, setYearlySales] = useState<SalesData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeChart, setActiveChart] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch orders stats
      const { data: orders } = await supabase
        .from('orders')
        .select('total, status, created_at');

      const confirmedOrders = orders?.filter(o => o.status !== 'cancelled') || [];
      const totalSales = confirmedOrders.reduce((sum, o) => sum + Number(o.total), 0);
      const totalOrders = confirmedOrders.length;

      // Fetch products stats
      const { data: products } = await supabase
        .from('products')
        .select('stock, is_active');

      const activeProducts = products?.filter(p => p.is_active) || [];
      const lowStock = activeProducts.filter(p => p.stock <= 5).length;

      setStats({
        totalSales,
        totalOrders,
        totalProducts: activeProducts.length,
        lowStockProducts: lowStock,
      });

      // Process sales data for charts
      if (orders) {
        processSalesData(confirmedOrders);
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error fetching dashboard data:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const processSalesData = (orders: any[]) => {
    const now = new Date();
    
    // Daily sales (last 7 days)
    const dailyData: SalesData[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayOrders = orders.filter(o => o.created_at.startsWith(dateStr));
      dailyData.push({
        date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        total: dayOrders.reduce((sum, o) => sum + Number(o.total), 0),
        orders: dayOrders.length,
      });
    }
    setDailySales(dailyData);

    // Weekly sales (last 4 weeks)
    const weeklyData: SalesData[] = [];
    for (let i = 3; i >= 0; i--) {
      const weekEnd = new Date(now);
      weekEnd.setDate(weekEnd.getDate() - (i * 7));
      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekStart.getDate() - 6);
      
      const weekOrders = orders.filter(o => {
        const orderDate = new Date(o.created_at);
        return orderDate >= weekStart && orderDate <= weekEnd;
      });
      
      const startLabel = weekStart.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      const endLabel = weekEnd.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      weeklyData.push({
        date: `${startLabel} - ${endLabel}`,
        total: weekOrders.reduce((sum, o) => sum + Number(o.total), 0),
        orders: weekOrders.length,
      });
    }
    setWeeklySales(weeklyData);

    // Monthly sales (last 6 months)
    const monthlyData: SalesData[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
      const monthOrders = orders.filter(o => o.created_at.startsWith(monthStr));
      
      monthlyData.push({
        date: monthDate.toLocaleDateString('pt-BR', { month: 'short' }),
        total: monthOrders.reduce((sum, o) => sum + Number(o.total), 0),
        orders: monthOrders.length,
      });
    }
    setMonthlySales(monthlyData);

    // Yearly sales (last 3 years)
    const yearlyData: SalesData[] = [];
    for (let i = 2; i >= 0; i--) {
      const year = now.getFullYear() - i;
      const yearOrders = orders.filter(o => o.created_at.startsWith(String(year)));
      yearlyData.push({
        date: String(year),
        total: yearOrders.reduce((sum, o) => sum + Number(o.total), 0),
        orders: yearOrders.length,
      });
    }
    setYearlySales(yearlyData);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getActiveChartData = () => {
    switch (activeChart) {
      case 'daily': return dailySales;
      case 'weekly': return weeklySales;
      case 'monthly': return monthlySales;
      case 'yearly': return yearlySales;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão geral do seu negócio — {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Vendas Totais</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(stats.totalSales)}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <DollarSign className="text-primary" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total de Pedidos</p>
                <p className="text-2xl font-bold">{stats.totalOrders}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center">
                <ShoppingCart className="text-secondary-foreground" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Produtos Ativos</p>
                <p className="text-2xl font-bold">{stats.totalProducts}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                <Package className="text-accent-foreground" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Estoque Baixo</p>
                <p className="text-2xl font-bold text-destructive">{stats.lowStockProducts}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <TrendingDown className="text-destructive" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Chart */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 size={20} />
              Gráfico de Vendas
            </CardTitle>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveChart('daily')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeChart === 'daily' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted hover:bg-accent'
                }`}
              >
                Diário
              </button>
              <button
                onClick={() => setActiveChart('weekly')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeChart === 'weekly' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted hover:bg-accent'
                }`}
              >
                Semanal
              </button>
              <button
                onClick={() => setActiveChart('monthly')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeChart === 'monthly' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted hover:bg-accent'
                }`}
              >
                Mensal
              </button>
              <button
                onClick={() => setActiveChart('yearly')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeChart === 'yearly' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted hover:bg-accent'
                }`}
              >
                Anual
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getActiveChartData()}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis 
                  tickFormatter={(value) => `R$${value}`}
                  className="text-xs"
                />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), 'Vendas']}
                  labelClassName="font-medium"
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar 
                  dataKey="total" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Orders Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp size={20} />
            Pedidos por Período
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getActiveChartData()}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  formatter={(value: number) => [value, 'Pedidos']}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="orders" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
