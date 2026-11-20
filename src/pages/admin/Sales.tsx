import { useEffect, useState } from 'react';
import { Search, Eye, Package, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { products as staticProducts } from '@/data/products';
import { extraProducts } from '@/data/extras';
import { resolveProductImage } from '@/utils/productImages';

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  shipping_cep: string | null;
  shipping_address: string | null;
  shipping_price: number;
  subtotal: number;
  total: number;
  status: string;
  payment_method: string | null;
  notes: string | null;
  created_at: string;
}

interface OrderItem {
  id: string;
  order_id?: string;
  product_id: number;
  product_name: string;
  product_price: number;
  quantity: number;
  total: number;
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  preparing: { label: 'Preparando', color: 'bg-purple-100 text-purple-800', icon: Package },
  confirmed: { label: 'Confirmando', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  delivered: { label: 'Entregue', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: XCircle },
};

const AdminSales = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, OrderItem[]>>({});
  const [imageById, setImageById] = useState<Record<number, string>>({});

  useEffect(() => {
    const map: Record<number, string> = {};
    staticProducts.forEach((p: any) => { if (p.image) map[p.id] = p.image; });
    extraProducts.forEach((p) => { if (p.image) map[p.id] = p.image; });
    supabase.from('products').select('id, image_url, image_urls').then(({ data }) => {
      (data || []).forEach((p: any) => {
        const url = p.image_url || p.image_urls?.[0];
        if (url) map[p.id] = resolveProductImage(url);
      });
      setImageById({ ...map });
    });
    setImageById({ ...map });
  }, []);

  const getItemImage = (productId: number) => imageById[productId] || '/placeholder.svg';

  useEffect(() => {
    fetchOrders();

    // Realtime: new orders appear automatically without refresh
    const channel = supabase
      .channel('admin-sales-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar pedidos');
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } else {
      setOrders(data || []);
      const ids = (data || []).map((o) => o.id);
      if (ids.length) {
        const { data: items } = await supabase
          .from('order_items')
          .select('id, order_id, product_id, product_name, product_price, quantity, total')
          .in('order_id', ids.slice(0, 500));
        const grouped: Record<string, OrderItem[]> = {};
        (items || []).forEach((it) => { (grouped[it.order_id] ||= []).push(it); });
        setItemsByOrder(grouped);
      }
    }
    setIsLoading(false);
  };

  const fetchOrderItems = async (orderId: string) => {
    const { data, error } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);

    if (error) {
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } else {
      setOrderItems(data || []);
    }
  };

  const openOrderModal = async (order: Order) => {
    setSelectedOrder(order);
    await fetchOrderItems(order.id);
    setIsModalOpen(true);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      toast.error('Erro ao atualizar status');
    } else {
      toast.success('Status atualizado!');
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getNoteValue = (notes: string | null, prefix: string) => {
    if (!notes) return null;
    const match = notes.split(' | ').find((part) => part.startsWith(prefix));
    return match ? match.replace(prefix, '').trim() : null;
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
        <h1 className="text-3xl font-serif font-bold text-foreground">Vendas</h1>
        <p className="text-muted-foreground">Acompanhe e gerencie seus pedidos</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input
            placeholder="Buscar por nome, email ou ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border border-input bg-background"
        >
          <option value="all">Todos os status</option>
          {Object.entries(statusConfig).map(([key, value]) => (
            <option key={key} value={key}>{value.label}</option>
          ))}
        </select>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="mx-auto mb-4 text-muted-foreground" size={48} />
            <h3 className="text-lg font-medium mb-2">Nenhum pedido encontrado</h3>
            <p className="text-muted-foreground">Os pedidos aparecerão aqui quando forem realizados</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const status = statusConfig[order.status] || statusConfig.preparing;
            const StatusIcon = status.icon;

            return (
              <Card key={order.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${status.color}`}>
                          <StatusIcon size={14} />
                          {status.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          #{order.id.slice(0, 8)}
                        </span>
                      </div>
                      <h3 className="font-semibold">{order.customer_name}</h3>
                      <p className="text-sm text-muted-foreground">{order.customer_email}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(order.created_at)}</p>
                      {itemsByOrder[order.id]?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {itemsByOrder[order.id].map((item) => (
                            <img
                              key={item.id}
                              src={getItemImage(item.product_id)}
                              alt={item.product_name}
                              title={`${item.product_name} x${item.quantity}`}
                              loading="lazy"
                              className="w-12 h-12 rounded-lg object-cover border border-border bg-muted"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{formatPrice(order.total)}</p>
                      <button
                        onClick={() => openOrderModal(order)}
                        className="mt-2 flex items-center gap-1 text-sm text-primary hover:underline"
                      >
                        <Eye size={16} />
                        Ver detalhes
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Order Details Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-serif font-bold">Pedido #{selectedOrder.id.slice(0, 8)}</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-accent rounded-full"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Status Update */}
              <div>
                <label className="block text-sm font-medium mb-2">Status do Pedido</label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(statusConfig).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => updateOrderStatus(selectedOrder.id, key)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        selectedOrder.status === key
                          ? value.color
                          : 'bg-muted hover:bg-accent'
                      }`}
                    >
                      {value.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              {selectedOrder.payment_method && (
                <div>
                  <h3 className="font-semibold mb-2">Forma de Pagamento</h3>
                  <p className="bg-muted/50 rounded-lg p-4 font-medium">{selectedOrder.payment_method}</p>
                </div>
              )}

              {/* Customer Info */}
              <div>
                <h3 className="font-semibold mb-2">Cliente</h3>
                <div className="bg-muted/50 rounded-lg p-4 space-y-1">
                  <p><strong>Nome:</strong> {selectedOrder.customer_name}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
                  {selectedOrder.customer_phone && (
                    <p><strong>Telefone:</strong> {selectedOrder.customer_phone}</p>
                  )}
                  {getNoteValue(selectedOrder.notes, 'Destinatário:') && (
                    <p><strong>Destinatário:</strong> {getNoteValue(selectedOrder.notes, 'Destinatário:')}</p>
                  )}
                  {getNoteValue(selectedOrder.notes, 'Retirada por:') && (
                    <p><strong>Retirada por:</strong> {getNoteValue(selectedOrder.notes, 'Retirada por:')}</p>
                  )}
                  {selectedOrder.shipping_cep && (
                    <p><strong>CEP:</strong> {selectedOrder.shipping_cep}</p>
                  )}
                  {selectedOrder.shipping_address && (
                    <p><strong>Endereço:</strong> {selectedOrder.shipping_address}</p>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="font-semibold mb-2">Produtos</h3>
                <div className="space-y-2">
                  {orderItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 bg-muted/50 rounded-lg p-3">
                      <img
                        src={getItemImage(item.product_id)}
                        alt={item.product_name}
                        className="w-16 h-16 rounded-lg object-cover border border-border bg-muted shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.product_price)} x {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold">{formatPrice(item.total)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Frete</span>
                  <span>{formatPrice(selectedOrder.shipping_price)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <h3 className="font-semibold mb-2">Observações</h3>
                  <p className="bg-muted/50 rounded-lg p-4 text-sm">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSales;
