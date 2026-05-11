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
import { ShoppingBag, Plus, Search, Calendar, CreditCard, Banknote, Landmark, DollarSign, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Badge } from '../ui/badge';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

export function Sales() {
  const [sales, setSales] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    recipeId: 'custom',
    customName: '',
    customCost: 0,
    customPrice: 0,
    quantity: 1,
    paymentType: 'nakit' as 'nakit' | 'kredi_karti' | 'havale'
  });

  useEffect(() => {
    const unsubSales = GenericService.subscribe('sales', (data) => setSales(data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())));
    const unsubRecipes = GenericService.subscribe('recipes', (data) => setRecipes(data));
    const unsubProducts = GenericService.subscribe('products', (data) => setProducts(data));
    return () => {
      unsubSales();
      unsubRecipes();
      unsubProducts();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let saleData: any = {
      quantity: formData.quantity,
      paymentType: formData.paymentType,
      date: new Date().toISOString()
    };

    if (formData.recipeId === 'custom') {
      if (!formData.customName || formData.customPrice <= 0) {
        toast.error('Lütfen ürün adı ve fiyat girin.');
        return;
      }
      saleData = {
        ...saleData,
        itemType: 'custom',
        itemId: 'custom-' + Date.now(),
        itemName: formData.customName,
        unitPrice: formData.customPrice,
        totalAmount: formData.customPrice * formData.quantity,
        totalCost: formData.customCost * formData.quantity,
        profit: (formData.customPrice - formData.customCost) * formData.quantity
      };
    } else {
      const recipe = recipes.find(r => r.id === formData.recipeId);
      if (!recipe) return;
      
      const totalAmount = recipe.salePrice * formData.quantity;
      const totalCost = recipe.totalProductionCost * formData.quantity;
      const totalProfit = (recipe.salePrice - recipe.totalProductionCost) * formData.quantity;

      saleData = {
        ...saleData,
        itemType: 'recipe',
        itemId: recipe.id,
        itemName: recipe.name,
        unitPrice: recipe.salePrice,
        totalAmount,
        totalCost,
        profit: totalProfit,
      };

      // Automatically Deduct Stock 
      if (recipe.ingredients && recipe.ingredients.length > 0) {
        for (const ing of recipe.ingredients) {
          const product = products.find(p => p.id === ing.productId);
          if (product) {
            const amountToDeduct = ing.amount * formData.quantity;
            const newStock = product.currentStock - amountToDeduct;
            await GenericService.update('products', product.id, { currentStock: newStock });
            await GenericService.add('stockMovements', {
              productId: product.id,
              amount: -amountToDeduct,
              type: 'satış',
              date: new Date().toISOString(),
              description: `${recipe.name} satışı için kullanıldı.`
            });
          }
        }
      }
    }

    try {
      await GenericService.add('sales', saleData);
      toast.success('Satış başarıyla kaydedildi.');
      setIsDialogOpen(false);
      setFormData({ recipeId: 'custom', customName: '', customCost: 0, customPrice: 0, quantity: 1, paymentType: 'nakit' });
    } catch (error) {
      toast.error('Satış kaydedilirken bir hata oluştu.');
    }
  };

  const resetForm = () => {
    setFormData({ recipeId: 'custom', customName: '', customCost: 0, customPrice: 0, quantity: 1, paymentType: 'nakit' });
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      toast.error('Geçerli bir kayıt ID bulunamadı.');
      return;
    }

    try {
      await GenericService.delete('sales', id);
      toast.success('Satış kaydı silindi.');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Silinirken bir hata oluştu.');
    }
  };

  const selectedRecipe = recipes.find(r => r.id === formData.recipeId);
  const currentTotal = formData.recipeId === 'custom' 
    ? formData.customPrice * formData.quantity 
    : (selectedRecipe?.salePrice || 0) * formData.quantity;

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-bakery-dark italic">Satışlar</h2>
          <p className="text-bakery-muted font-bold tracking-widest uppercase text-[10px] opacity-60">Günlük Operasyon & Gelir Takibi</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-[20px] sm:rounded-[24px] shadow-2xl shadow-emerald-600/10 gap-2 sm:gap-4 px-4 sm:px-8 py-3 sm:py-6 h-11 sm:h-auto font-bold text-[10px] sm:text-xs uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95" />}>
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Yeni Satış
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-[32px] glass border-white/60 p-10 max-h-[95vh] overflow-y-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-bakery-dark italic">Satış Kaydı</DialogTitle>
                <DialogDescription className="text-bakery-muted font-medium">
                  Reçeteli bir ürün veya özel bir ekleme yapın.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Satılacak Ürün *</label>
                  <Select 
                    value={formData.recipeId} 
                    onValueChange={val => setFormData({ ...formData, recipeId: val })}
                  >
                    <SelectTrigger className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold">
                      <SelectValue placeholder="Seçiniz...">
                        {formData.recipeId === 'custom' ? 'Özel Ürün (Listedeki Olmayan)' : (recipes.find(r => r.id === formData.recipeId)?.name || undefined)}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="glass rounded-xl overflow-hidden mt-1">
                      <SelectItem value="custom" className="font-bold text-bakery-brown bg-bakery-brown/5">
                        ✨ Özel Ürün Ekle
                      </SelectItem>
                      {recipes.map(r => (
                        <SelectItem key={r.id} value={r.id} className="font-bold text-bakery-dark">
                          {r.name} (₺{r.salePrice})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {formData.recipeId === 'custom' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-4 pt-2 border-t border-white/20"
                  >
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Ürün Adı</label>
                      <Input 
                        placeholder="Örn: Yaş Pasta"
                        value={formData.customName}
                        onChange={e => setFormData({ ...formData, customName: e.target.value })}
                        className="rounded-xl border-white/40 h-11 bg-white/20 backdrop-blur-sm font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Maliyet (₺)</label>
                        <Input 
                          type="number"
                          placeholder="0.00"
                          value={formData.customCost}
                          onChange={e => setFormData({ ...formData, customCost: parseFloat(e.target.value) || 0 })}
                          className="rounded-xl border-white/40 h-11 bg-white/20 backdrop-blur-sm font-bold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Satış Fiyatı (₺)</label>
                        <Input 
                          type="number"
                          placeholder="0.00"
                          value={formData.customPrice}
                          onChange={e => setFormData({ ...formData, customPrice: parseFloat(e.target.value) || 0 })}
                          className="rounded-xl border-white/40 h-11 bg-white/20 backdrop-blur-sm font-bold"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Adet</label>
                    <Input 
                      type="number"
                      min="1"
                      value={formData.quantity} 
                      onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                      className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold text-center text-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Ödeme</label>
                    <Select 
                      value={formData.paymentType} 
                      onValueChange={(val: any) => setFormData({ ...formData, paymentType: val })}
                    >
                      <SelectTrigger className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass rounded-xl overflow-hidden mt-1">
                        <SelectItem value="nakit" className="font-bold text-bakery-dark italic">💰 Nakit</SelectItem>
                        <SelectItem value="kredi_karti" className="font-bold text-bakery-dark italic">💳 Kredi Kartı</SelectItem>
                        <SelectItem value="havale" className="font-bold text-bakery-dark italic">🏦 Havale</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="bg-emerald-600 p-8 rounded-[24px] border border-emerald-500/20 flex justify-between items-center shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)]"></div>
                  <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em] leading-none relative z-10">Toplam Tahsilat</span>
                  <span className="text-4xl font-black text-white italic tabular-nums leading-none relative z-10 drop-shadow-lg">
                    ₺{currentTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <DialogFooter className="gap-3 pt-4 border-t border-white/10">
                <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-2xl font-bold h-12 px-8">İptal</Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold h-12 px-12 shadow-xl shadow-emerald-500/20 text-lg group">
                  Kaydet
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/40 bg-white/10 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bakery-muted" />
            <Input 
              placeholder="Satış ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 rounded-2xl border-white/40 bg-white/20 backdrop-blur-sm focus:bg-white/40 h-11 font-bold italic text-sm"
            />
          </div>
        </div>
        <div className="p-0 sm:p-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-white/20">
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted min-w-[150px]">Ürün</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Adet</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Tutar</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Kâr</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted min-w-[150px]">Ödeme & Tarih</TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-widest text-bakery-muted">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.filter(s => s.itemName.toLowerCase().includes(searchTerm.toLowerCase())).length > 0 ? (
                sales.filter(s => s.itemName.toLowerCase().includes(searchTerm.toLowerCase())).map((s) => (
                  <TableRow key={s.id} className="group hover:bg-white/30 border-white/10 transition-all duration-300">
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 border border-emerald-500/20 shadow-sm group-hover:scale-110 transition-transform shrink-0">
                          <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <p className="font-bold text-bakery-dark italic text-sm sm:text-base leading-tight truncate">{s.itemName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-bakery-muted italic text-base tabular-nums">{s.quantity} Adet</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-bakery-dark italic text-lg tabular-nums">₺{s.totalAmount?.toFixed(2)}</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-emerald-600 italic text-lg tabular-nums">+₺{s.profit?.toFixed(2)}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <div className="h-6 px-2 rounded-full bg-white/40 border border-white/60 flex items-center gap-1.5 shadow-sm">
                            {s.paymentType === 'nakit' ? <Banknote className="w-3 h-3 text-bakery-muted" /> : s.paymentType === 'kredi_karti' ? <CreditCard className="w-3 h-3 text-bakery-muted" /> : <Landmark className="w-3 h-3 text-bakery-muted" />}
                            <span className="text-[10px] font-bold text-bakery-muted uppercase tracking-widest capitalize">{s.paymentType.replace('_', ' ')}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-60">
                          <Calendar className="w-3 h-3 text-bakery-muted" />
                          <span className="text-[10px] text-bakery-muted font-bold uppercase tracking-widest">
                            {s.date ? format(new Date(s.date), 'd MMM yyyy, HH:mm', { locale: tr }) : '-'}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2 pr-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDelete(s.id);
                          }} 
                          className="hover:bg-red-50 text-red-600 rounded-xl h-10 w-10 border border-red-100/30 hover:border-red-100 transition-all shadow-sm bg-white/50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-bakery-muted space-y-4">
                      <div className="w-20 h-20 bg-white/20 rounded-[32px] flex items-center justify-center backdrop-blur-md border border-white/40">
                        <ShoppingBag className="w-10 h-10 opacity-40" />
                      </div>
                      <p className="font-bold italic">Henüz satış kaydı bulunmuyor.</p>
                    </div>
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
