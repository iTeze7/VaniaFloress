import { useEffect, useState, useRef } from 'react';
import { Plus, Pencil, Trash2, Search, Package, X, Upload, RefreshCw, Flame } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { products as catalogProducts } from '@/data/products';
import { extraProducts } from '@/data/extras';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  image_urls?: string[] | null;
  category: string;
  dimensions_height: string | null;
  dimensions_width: string | null;
  dimensions_packaging: string | null;
  colors: string[] | null;
  characteristics?: string[] | null;
  care: string[] | null;
  validity: string | null;
  stock: number;
  is_active: boolean;
  is_promotional: boolean;
  promotional_label: string | null;
  created_at: string;
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  images: string[];
  category: string;
  dimensions_height: string;
  dimensions_width: string;
  dimensions_packaging: string;
  colors: string;
  characteristics: string;
  care: string;
  validity: string;
  stock: string;
  is_active: boolean;
  is_promotional: boolean;
  promotional_label: string;
}

const emptyForm: ProductForm = {
  name: '',
  description: '',
  price: '',
  images: [],
  category: 'flores',
  dimensions_height: '',
  dimensions_width: '',
  dimensions_packaging: '',
  colors: '',
  characteristics: '',
  care: '',
  validity: '',
  stock: '0',
  is_active: true,
  is_promotional: false,
  promotional_label: '',
};

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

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

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const getProductImages = (product: Product): string[] => {
    const gallery = (product.image_urls || []).filter(Boolean);
    if (gallery.length > 0) return gallery.slice(0, 3);
    return product.image_url ? [product.image_url] : [];
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      images: getProductImages(product),
      category: product.category,
      dimensions_height: product.dimensions_height || '',
      dimensions_width: product.dimensions_width || '',
      dimensions_packaging: product.dimensions_packaging || '',
      colors: product.colors?.join(', ') || '',
      characteristics: product.characteristics?.join('\n') || '',
      care: product.care?.join('\n') || '',
      validity: product.validity || '',
      stock: product.stock.toString(),
      is_active: product.is_active,
      is_promotional: product.is_promotional,
      promotional_label: product.promotional_label || '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setForm(emptyForm);
  };

  const openFilePicker = (slot: number) => {
    setActiveSlot(slot);
    if (fileInputRef.current) fileInputRef.current.value = '';
    fileInputRef.current?.click();
  };

  const removeImage = (slot: number) => {
    setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== slot) }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione uma imagem válida');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 5MB');
      return;
    }

    const slot = activeSlot;
    if (slot > 2) {
      toast.error('Máximo de 3 imagens por produto');
      return;
    }

    setUploadingSlot(slot);

    try {
      // Create a unique file name
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `products/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      setForm(prev => {
        const images = [...prev.images];
        images[slot] = publicUrl;
        return { ...prev, images: images.filter(Boolean).slice(0, 3) };
      });
      toast.success('Imagem enviada com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar imagem');
    } finally {
      setUploadingSlot(null);
    }
  };

  const syncCatalogProducts = async () => {
    if (!confirm('Isso irá sincronizar todos os produtos do catálogo com o banco de dados. O estoque NÃO será alterado. Continuar?')) return;

    setIsSyncing(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      // Buscar produtos existentes para verificar quais já têm estoque
      const { data: existingProducts } = await supabase
        .from('products')
        .select('id');
      
      const existingIds = new Set(existingProducts?.map(p => p.id) || []);

      // Buscar imagens existentes para não sobrescrever uploads do admin
      const { data: existingWithImages } = await supabase
        .from('products')
        .select('id, image_url');
      const existingImageMap = new Map(
        (existingWithImages || []).map(p => [p.id, p.image_url])
      );

      // Sync catalog products
      for (const product of catalogProducts) {
        const isNew = !existingIds.has(product.id);
        const existingImage = existingImageMap.get(product.id);
        // Preserve admin-uploaded images (Supabase storage URLs)
        const shouldKeepImage = existingImage && existingImage.startsWith('http');
        const productData: any = {
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          image_url: shouldKeepImage ? existingImage : product.image,
          category: product.category,
          characteristics: product.characteristics || null,
          care: product.care || null,
          is_active: true,
        };
        if (isNew) productData.stock = 10;

        const { error } = await supabase
          .from('products')
          .upsert(productData, { onConflict: 'id', ignoreDuplicates: false });
        if (error) { errorCount++; console.error(`Erro ao sincronizar ${product.name}:`, error); }
        else { successCount++; }
      }

      // Sync extra products (pelúcias e chocolates)
      for (const extra of extraProducts) {
        const isNew = !existingIds.has(extra.id);
        const existingImage = existingImageMap.get(extra.id);
        const shouldKeepImage = existingImage && existingImage.startsWith('http');
        const productData: any = {
          id: extra.id,
          name: extra.name,
          description: extra.description,
          price: extra.price,
          image_url: shouldKeepImage ? existingImage : extra.image,
          category: extra.category,
          characteristics: extra.characteristics || null,
          care: null,
          is_active: true,
        };
        if (isNew) productData.stock = 10;

        const { error } = await supabase
          .from('products')
          .upsert(productData, { onConflict: 'id', ignoreDuplicates: false });
        if (error) { errorCount++; console.error(`Erro ao sincronizar ${extra.name}:`, error); }
        else { successCount++; }
      }

      toast.success(`Sincronização concluída! ${successCount} produtos atualizados${errorCount > 0 ? `, ${errorCount} erros` : ''}`);
      fetchProducts();
    } catch (error: any) {
      toast.error(error.message || 'Erro na sincronização');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const productData = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      image_url: form.images[0] || null,
      image_urls: form.images.filter(Boolean).slice(0, 3),
      category: form.category,
      dimensions_height: form.dimensions_height || null,
      dimensions_width: form.dimensions_width || null,
      dimensions_packaging: form.dimensions_packaging || null,
      colors: form.colors ? form.colors.split(',').map(c => c.trim()) : null,
      characteristics: form.characteristics ? form.characteristics.split('\n').map(c => c.trim()).filter(Boolean) : null,
      care: form.care ? form.care.split('\n').map(c => c.trim()).filter(Boolean) : null,
      validity: form.validity || null,
      stock: parseInt(form.stock) || 0,
      is_active: form.is_active,
      is_promotional: form.is_promotional,
      promotional_label: form.promotional_label || null,
    };

    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (error) throw error;
        toast.success('Produto atualizado com sucesso!');
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData]);

        if (error) throw error;
        toast.success('Produto cadastrado com sucesso!');
      }

      closeModal();
      fetchProducts();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar produto');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Deseja realmente excluir "${product.name}"?`)) return;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id);

    if (error) {
      toast.error('Erro ao excluir produto');
    } else {
      toast.success('Produto excluído com sucesso!');
      fetchProducts();
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      flores: '🌸 Flores',
      cestas: '🎁 Cestas',
      arranjos: '💐 Arranjos',
      'datas-comemorativas': '🎉 Datas Comemorativas',
      pelucias: '🧸 Pelúcias',
      chocolates: '🍫 Chocolates',
      extras: '✨ Extras',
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Produtos</h1>
          <p className="text-muted-foreground">Gerencie seu catálogo de produtos</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={syncCatalogProducts}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent hover:bg-accent/80 transition-colors text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw size={18} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Sincronizando...' : 'Sincronizar Catálogo'}
          </button>
          <button
            onClick={openCreateModal}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Novo Produto
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
        <Input
          placeholder="Buscar produtos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="mx-auto mb-4 text-muted-foreground" size={48} />
            <h3 className="text-lg font-medium mb-2">Nenhum produto encontrado</h3>
            <p className="text-muted-foreground">Cadastre seu primeiro produto para começar</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => (
            <Card key={product.id} className={!product.is_active ? 'opacity-60' : ''}>
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center">
                      <Package className="text-muted-foreground" size={24} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">{getCategoryLabel(product.category)}</p>
                    <p className="text-lg font-bold text-primary mt-1">{formatPrice(product.price)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        product.stock > 5 
                          ? 'bg-secondary text-secondary-foreground' 
                          : product.stock > 0 
                            ? 'bg-yellow-100 text-yellow-800' 
                            : 'bg-destructive/10 text-destructive'
                      }`}>
                        Estoque: {product.stock}
                      </span>
                      {!product.is_active && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          Inativo
                        </span>
                      )}
                      {product.is_promotional && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-500 text-white font-bold flex items-center gap-1">
                          <Flame size={10} />
                          {product.promotional_label || 'Promoção'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => openEditModal(product)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-accent hover:bg-accent/80 transition-colors text-sm"
                  >
                    <Pencil size={16} />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(product)}
                    className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors text-sm"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold">
                {editingProduct ? 'Editar Produto' : 'Novo Produto'}
              </h2>
              <button onClick={closeModal} className="p-2 hover:bg-accent rounded-full">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Nome *</label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Descrição *</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm min-h-[80px]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Preço (R$) *</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Categoria *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
                    required
                  >
                    <option value="flores">🌸 Flores</option>
                    <option value="cestas">🎁 Cestas</option>
                    <option value="arranjos">💐 Arranjos</option>
                    <option value="datas-comemorativas">💖 Dia dos Namorados</option>
                    <option value="pelucias">🧸 Pelúcias</option>
                    <option value="chocolates">🍫 Chocolates</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Estoque *</label>
                  <Input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Imagens do Produto (até 3)</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((slot) => {
                      const url = form.images[slot];
                      const disabled = !url && slot > form.images.length;
                      return (
                        <div key={slot} className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">
                            {slot === 0 ? 'Imagem principal' : `Imagem ${slot + 1}`}
                          </p>
                          {url ? (
                            <div className="relative">
                              <img
                                src={url}
                                alt={`Preview ${slot + 1}`}
                                className="w-full aspect-square object-cover rounded-lg border border-border"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(slot)}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center text-xs"
                                aria-label="Remover imagem"
                              >
                                ×
                              </button>
                              <button
                                type="button"
                                onClick={() => openFilePicker(slot)}
                                disabled={uploadingSlot !== null}
                                className="w-full mt-1 text-xs px-2 py-1 rounded-md bg-accent hover:bg-accent/80 transition-colors disabled:opacity-50"
                              >
                                {uploadingSlot === slot ? 'Enviando...' : 'Substituir'}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openFilePicker(slot)}
                              disabled={disabled || uploadingSlot !== null}
                              className="w-full aspect-square rounded-lg border border-dashed border-border bg-muted flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground hover:bg-accent transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Upload size={18} />
                              {uploadingSlot === slot ? 'Enviando...' : '+ Adicionar foto'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    A primeira imagem é a principal. Formatos: JPG, PNG, WEBP. Máx: 5MB cada.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Altura</label>
                  <Input
                    value={form.dimensions_height}
                    onChange={(e) => setForm({ ...form, dimensions_height: e.target.value })}
                    placeholder="Ex: 45 cm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Largura</label>
                  <Input
                    value={form.dimensions_width}
                    onChange={(e) => setForm({ ...form, dimensions_width: e.target.value })}
                    placeholder="Ex: 30 cm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Embalagem</label>
                  <Input
                    value={form.dimensions_packaging}
                    onChange={(e) => setForm({ ...form, dimensions_packaging: e.target.value })}
                    placeholder="Ex: Papel kraft com laço de cetim"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Cores (separadas por vírgula)</label>
                  <Input
                    value={form.colors}
                    onChange={(e) => setForm({ ...form, colors: e.target.value })}
                    placeholder="Vermelho, Rosa, Branco"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Composto por (um item por linha)</label>
                  <textarea
                    value={form.characteristics}
                    onChange={(e) => setForm({ ...form, characteristics: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm min-h-[80px]"
                    placeholder="Rosas vermelhas&#10;Folhagens&#10;Laço"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Cuidados (um por linha)</label>
                  <textarea
                    value={form.care}
                    onChange={(e) => setForm({ ...form, care: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm min-h-[80px]"
                    placeholder="Troque a água a cada 2 dias&#10;Mantenha longe do sol"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Validade</label>
                  <Input
                    value={form.validity}
                    onChange={(e) => setForm({ ...form, validity: e.target.value })}
                    placeholder="Ex: Flores frescas duram de 7 a 10 dias"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                      className="w-4 h-4 rounded border-input"
                    />
                    <span className="text-sm font-medium">Produto ativo (visível na loja)</span>
                  </label>
                </div>

                {/* Promoção */}
                <div className="md:col-span-2 p-4 rounded-xl border-2 border-dashed border-red-300 bg-red-50/50 space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_promotional}
                      onChange={(e) => setForm({ ...form, is_promotional: e.target.checked })}
                      className="w-4 h-4 rounded border-input accent-red-500"
                    />
                    <Flame size={16} className="text-red-500" />
                    <span className="text-sm font-bold text-red-600">Ativar etiqueta de PROMOÇÃO 🔥</span>
                  </label>
                  {form.is_promotional && (
                    <div>
                      <label className="block text-sm font-medium mb-1 text-red-600">Texto da etiqueta</label>
                      <Input
                        value={form.promotional_label}
                        onChange={(e) => setForm({ ...form, promotional_label: e.target.value })}
                        placeholder="Ex: 20% OFF, Oferta Especial, Queima de Estoque"
                        className="border-red-300 focus:border-red-500"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Deixe vazio para exibir "PROMOÇÃO"</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 rounded-lg border border-input hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  {isSaving ? 'Salvando...' : editingProduct ? 'Atualizar' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
