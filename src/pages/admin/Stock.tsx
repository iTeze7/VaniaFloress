import { useEffect, useState } from 'react';
import { Search, AlertTriangle, Package, TrendingDown, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  is_active: boolean;
  image_url: string | null;
}

const AdminStock = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [editingStock, setEditingStock] = useState<{ id: number; value: string } | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('id, name, category, price, stock, is_active, image_url')
      .order('stock', { ascending: true });

    if (error) {
      toast.error('Erro ao carregar produtos');
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } else {
      setProducts(data || []);
    }
    setIsLoading(false);
  };

  const updateStock = async (productId: number, newStock: number) => {
    if (newStock < 0) {
      toast.error('Estoque não pode ser negativo');
      return;
    }

    const { error } = await supabase
      .from('products')
      .update({ stock: newStock })
      .eq('id', productId);

    if (error) {
      toast.error('Erro ao atualizar estoque');
    } else {
      toast.success('Estoque atualizado!');
      fetchProducts();
    }
    setEditingStock(null);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = 
      stockFilter === 'all' ||
      (stockFilter === 'low' && p.stock > 0 && p.stock <= 5) ||
      (stockFilter === 'out' && p.stock === 0);
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: products.length,
    inStock: products.filter(p => p.stock > 5).length,
    lowStock: products.filter(p => p.stock > 0 && p.stock <= 5).length,
    outOfStock: products.filter(p => p.stock === 0).length,
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      flores: '🌸 Flores',
      cestas: '🎁 Cestas',
      presentes: '🎀 Presentes',
    };
    return labels[category] || category;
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
        <h1 className="text-3xl font-serif font-bold text-foreground">Estoque</h1>
        <p className="text-muted-foreground">Controle o estoque dos seus produtos</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
              <Package size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center">
              <TrendingUp size={20} className="text-secondary-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary-foreground">{stats.inStock}</p>
              <p className="text-xs text-muted-foreground">Em estoque</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
              <AlertTriangle size={20} className="text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">{stats.lowStock}</p>
              <p className="text-xs text-muted-foreground">Estoque baixo</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
              <TrendingDown size={20} className="text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold text-destructive">{stats.outOfStock}</p>
              <p className="text-xs text-muted-foreground">Esgotados</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input
            placeholder="Buscar produtos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setStockFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              stockFilter === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-accent'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setStockFilter('low')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              stockFilter === 'low' ? 'bg-yellow-500 text-white' : 'bg-muted hover:bg-accent'
            }`}
          >
            Estoque Baixo
          </button>
          <button
            onClick={() => setStockFilter('out')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              stockFilter === 'out' ? 'bg-destructive text-destructive-foreground' : 'bg-muted hover:bg-accent'
            }`}
          >
            Esgotados
          </button>
        </div>
      </div>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Produto</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Categoria</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Preço</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Estoque</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-muted/50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                            <Package className="text-muted-foreground" size={20} />
                          </div>
                        )}
                        <span className="font-medium">{product.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm">{getCategoryLabel(product.category)}</td>
                    <td className="p-4 font-medium">{formatPrice(product.price)}</td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            if (product.stock > 0) {
                              updateStock(product.id, product.stock - 1);
                            }
                          }}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors text-lg font-bold"
                          disabled={product.stock === 0}
                        >
                          −
                        </button>
                        <Input
                          type="number"
                          min="0"
                          value={editingStock?.id === product.id ? editingStock.value : product.stock.toString()}
                          onChange={(e) => setEditingStock({ id: product.id, value: e.target.value })}
                          onBlur={() => {
                            if (editingStock?.id === product.id) {
                              updateStock(product.id, parseInt(editingStock.value) || 0);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              updateStock(product.id, parseInt(editingStock?.value || product.stock.toString()) || 0);
                            }
                          }}
                          className={`w-16 text-center font-bold ${
                            product.stock === 0
                              ? 'text-destructive'
                              : product.stock <= 5
                                ? 'text-yellow-600'
                                : 'text-secondary-foreground'
                          }`}
                        />
                        <button
                          onClick={() => updateStock(product.id, product.stock + 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors text-lg font-bold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {product.stock === 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-destructive/10 text-destructive">
                          <TrendingDown size={14} />
                          Esgotado
                        </span>
                      ) : product.stock <= 5 ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">
                          <AlertTriangle size={14} />
                          Baixo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-secondary/50 text-secondary-foreground">
                          <TrendingUp size={14} />
                          Ok
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminStock;
