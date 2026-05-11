import React, { useState, useEffect } from 'react';
import { GenericService } from '../../services/genericService';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '../ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { Plus, Pencil, Trash2, Search, Package, AlertTriangle, Info } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Badge } from '../ui/badge';
import { motion } from 'motion/react';

export function Products() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    categoryId: '',
    purchasePrice: 0,
    quantity: 0,
    unitType: 'gr',
    barcode: ''
  });

  useEffect(() => {
    const unsubProducts = GenericService.subscribe('products', (data) => setProducts(data));
    const unsubCategories = GenericService.subscribe('categories', (data) => setCategories(data));
    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const calculateUnitCost = () => {
    if (formData.purchasePrice > 0 && formData.quantity > 0) {
      return formData.purchasePrice / formData.quantity;
    }
    return 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.purchasePrice <= 0 || formData.quantity <= 0) {
      toast.error('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }

    const unitCost = calculateUnitCost();
    const dataToSave = { ...formData, unitCost };

    try {
      if (editingProduct) {
        await GenericService.update('products', editingProduct.id, dataToSave);
        toast.success('Ürün güncellendi.');
      } else {
        await GenericService.add('products', dataToSave);
        toast.success('Ürün eklendi.');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Bir hata oluştu.');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      brand: '',
      categoryId: '',
      purchasePrice: 0,
      quantity: 0,
      unitType: 'gr',
      barcode: ''
    });
    setEditingProduct(null);
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      brand: product.brand || '',
      categoryId: product.categoryId,
      purchasePrice: product.purchasePrice,
      quantity: product.quantity,
      unitType: product.unitType,
      barcode: product.barcode || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      toast.error('ID bulunamadı.');
      return;
    }

    try {
      await GenericService.delete('products', id);
      toast.success('Ürün silindi.');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Silinirken bir hata oluştu.');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.brand?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-bakery-dark italic">Ürünler</h2>
          <p className="text-bakery-muted font-bold tracking-widest uppercase text-[10px] opacity-60">Ham Madde & Maliyet Yönetimi</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger render={<Button className="bg-bakery-dark hover:bg-black text-white rounded-[20px] sm:rounded-[24px] shadow-2xl shadow-bakery-dark/10 gap-2 sm:gap-4 px-4 sm:px-8 py-3 sm:py-6 h-11 sm:h-auto font-bold text-[10px] sm:text-xs uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95" />}>
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Ürün Ekle
          </DialogTrigger>
          <DialogContent className="sm:max-w-[650px] rounded-none sm:rounded-[42px] glass border-none sm:border sm:border-white/40 p-0 overflow-hidden sm:h-auto h-full max-h-screen sm:max-h-[90vh] shadow-2xl flex flex-col">
            <div className="p-8 sm:p-12 overflow-y-auto flex-1 scrollbar-none">
              <form onSubmit={handleSubmit} className="space-y-10">
                <DialogHeader className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <DialogTitle className="text-3xl font-black text-bakery-dark italic tracking-tighter">
                        {editingProduct ? 'Ürünü Güncelle' : 'Yeni Ham Madde'}
                      </DialogTitle>
                      <DialogDescription className="text-bakery-muted font-bold tracking-tight text-sm mt-2">
                        Ham madde ve maliyet detaylarını Apple standartlarında belirtin.
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
              
                <div className="space-y-8 py-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted ml-1 opacity-60">Ürün İsmi *</label>
                      <Input 
                        value={formData.name} 
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Örn: Buğday Unu"
                        className="glass-input h-14 font-bold text-bakery-dark"
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted ml-1 opacity-60">Marka</label>
                      <Input 
                        value={formData.brand} 
                        onChange={e => setFormData({ ...formData, brand: e.target.value })}
                        placeholder="Marka bilgisi"
                        className="glass-input h-14 font-bold text-bakery-dark"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted ml-1 opacity-60">Kategori</label>
                      <Select 
                        value={formData.categoryId} 
                        onValueChange={val => setFormData({ ...formData, categoryId: val })}
                      >
                        <SelectTrigger className="glass-input h-14 font-bold text-bakery-dark border-none">
                          <SelectValue placeholder="Kategori Seç">
                            {categories.find(c => c.id === formData.categoryId)?.name || undefined}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="rounded-[24px] glass border-white/20 p-2 shadow-2xl">
                          <SelectItem value="none" className="font-bold text-bakery-muted italic">Kategorisiz</SelectItem>
                          {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id} className="font-bold text-bakery-dark">{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted ml-1 opacity-60">Barkod</label>
                      <Input 
                        value={formData.barcode} 
                        onChange={e => setFormData({ ...formData, barcode: e.target.value })}
                        placeholder="Barkod numarası"
                        className="glass-input h-14 font-bold text-bakery-dark"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 ring-1 ring-bakery-brown/10 p-8 rounded-[32px] bg-white/30 backdrop-blur-sm shadow-sm">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted ml-1 opacity-60">Alış Fiyatı *</label>
                      <Input 
                        type="number"
                        step="0.01"
                        value={formData.purchasePrice} 
                        onChange={e => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                        className="glass-input h-14 font-black text-xl italic text-bakery-dark bg-white/40"
                      />
                    </div>
                    <div className="space-y-3 flex flex-col justify-end">
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted ml-1 opacity-60">Miktar & Birim *</label>
                        <Select 
                          value={formData.unitType} 
                          onValueChange={val => setFormData({ ...formData, unitType: val })}
                        >
                          <SelectTrigger className="w-20 h-auto p-0 border-none bg-transparent font-black italic text-bakery-brown text-right focus:ring-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="glass rounded-[24px] p-1 border-white/20">
                            <SelectItem value="kg">kg</SelectItem>
                            <SelectItem value="gr">gr</SelectItem>
                            <SelectItem value="lt">lt</SelectItem>
                            <SelectItem value="ml">ml</SelectItem>
                            <SelectItem value="adet">adet</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Input 
                        type="number"
                        value={formData.quantity} 
                        onChange={e => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                        className="glass-input h-14 font-black text-xl italic text-bakery-dark bg-white/40"
                      />
                    </div>
                  </div>
                  
                  <div className="px-4 py-2 text-center">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-bakery-muted opacity-40">
                      Birim Maliyet: <span className="text-bakery-dark">₺{calculateUnitCost().toFixed(4)} / {formData.unitType}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-10 border-t border-white/20">
                  <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="flex-1 rounded-[22px] h-16 font-black uppercase tracking-[0.2em] text-[10px] sm:order-1 order-2">Vazgeç</Button>
                  <Button type="submit" className="flex-1 bg-bakery-dark hover:bg-black text-white rounded-[22px] h-16 font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl sm:order-2 order-1 active:scale-95 transition-all">
                    {editingProduct ? 'Güncelle' : 'Kaydet'}
                  </Button>
                </div>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card overflow-hidden border-none shadow-none sm:shadow-[0_8px_32px_rgba(121,85,72,0.05)] sm:border sm:border-white/50">
        <div className="p-6 sm:p-8 border-b border-white/20 sm:border-white/40 bg-white/5 sm:bg-white/10">
          <div className="relative max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bakery-muted opacity-60" />
            <Input 
              placeholder="Ürün veya marka ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 glass-input h-12 font-bold italic text-sm tracking-tight"
            />
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="block sm:hidden p-6 space-y-4">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((p) => {
              const category = categories.find(c => c.id === p.categoryId);
              return (
                <div key={p.id} className="glass-card p-6 border-white/40 relative overflow-hidden group">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-bakery-dark/5 flex items-center justify-center text-bakery-dark">
                        <Package className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-bakery-dark italic text-lg leading-tight truncate px-0.5">{p.name}</h4>
                        <p className="text-[10px] text-bakery-muted font-bold tracking-[0.2em] uppercase mt-1 opacity-60 truncate">
                          {p.brand || 'No Brand'} • {p.barcode || 'No Barcode'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase text-bakery-muted tracking-widest opacity-40">Kategori</p>
                      <Badge variant="outline" className={cn(
                        "rounded-full border-white/60 font-bold text-[9px] uppercase tracking-widest px-3 py-1",
                        category && p.categoryId !== 'none' ? "bg-bakery-brown/10 text-bakery-brown border-bakery-brown/20" : "bg-white/40 text-bakery-muted opacity-50"
                      )}>
                        {(category && p.categoryId !== 'none') ? category.name : 'Genel'}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[9px] font-black uppercase text-bakery-muted tracking-widest opacity-40">Birim Maliyet</p>
                      <p className="font-bold text-bakery-dark italic leading-none">₺{p.unitCost?.toFixed(3)} <span className="text-[9px] text-bakery-muted not-italic opacity-60">/{p.unitType}</span></p>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-white/20 flex items-center justify-between">
                    <p className="text-[9px] font-bold text-bakery-muted opacity-40 uppercase tracking-widest">S. Güncelleme: {format(new Date(), 'dd MMM', { locale: tr })}</p>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(p)} className="h-9 w-9 p-0 rounded-xl bg-white/40 text-bakery-dark shadow-sm">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)} className="h-9 w-9 p-0 rounded-xl bg-rose-50 text-rose-600 shadow-sm border border-rose-100/50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto border border-white/20">
                <Search className="w-6 h-6 text-bakery-muted opacity-20" />
              </div>
              <p className="font-bold text-bakery-muted italic text-sm">Ürün bulunamadı.</p>
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden sm:block p-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-white/20">
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted/60 pl-8">Bilgi</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted/60">Kategori</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted/60">Maliyet</TableHead>
                <TableHead className="text-right text-[10px] font-black uppercase tracking-[0.2em] text-bakery-muted/60 pr-8">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => {
                  const category = categories.find(c => c.id === p.categoryId);
                  return (
                    <TableRow key={p.id} className="group hover:bg-white/20 border-white/5 transition-all duration-300">
                      <TableCell className="pl-8 py-6">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-2xl bg-bakery-dark/5 flex items-center justify-center text-bakery-dark group-hover:scale-110 transition-all duration-500 shadow-inner border border-white/40">
                            <Package className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold text-bakery-dark italic text-base leading-none">{p.name}</p>
                            <p className="text-[9px] text-bakery-muted font-bold tracking-[0.2em] uppercase mt-1.5 opacity-60">{p.brand || 'Markasız'} • {p.barcode || 'Barkod Yok'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn(
                          "rounded-full border-white/60 shadow-sm font-bold text-[9px] uppercase tracking-widest px-4 py-1.5 transition-all",
                          category && p.categoryId !== 'none' 
                            ? "bg-bakery-brown/5 text-bakery-brown border-bakery-brown/20" 
                            : "bg-white/40 text-bakery-muted opacity-50"
                        )}>
                          {(category && p.categoryId !== 'none') ? category.name : 'Genel'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-bakery-dark italic text-lg leading-tight">₺{p.unitCost?.toFixed(3)}</span>
                          <span className="text-[9px] text-bakery-muted font-bold uppercase tracking-widest opacity-40 mt-1">Per {p.unitType}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(p)} className="hover:bg-bakery-dark hover:text-white rounded-xl h-10 w-10 transition-all active:scale-95 shadow-sm border border-transparent hover:border-bakery-dark/20">
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDelete(p.id);
                            }} 
                            className="hover:bg-rose-500 hover:text-white text-rose-500 rounded-xl h-10 w-10 transition-all active:scale-95 shadow-sm border border-transparent hover:border-rose-200 bg-white/50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-40 text-center">
                    <p className="font-bold italic text-bakery-muted opacity-40">Sonuç bulunamadı.</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
