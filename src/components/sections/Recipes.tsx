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
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  ChefHat, 
  Calculator, 
  X,
  ChevronRight,
  TrendingUp,
  Coins
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';

export function Recipes() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    salePrice: 0,
    servings: 1,
    prepTime: 0,
    packagingCost: 0,
    laborCost: 0,
    overheadCost: 0,
  });

  const [ingredients, setIngredients] = useState<any[]>([]);

  useEffect(() => {
    const unsubRecipes = GenericService.subscribe('recipes', (data) => setRecipes(data));
    const unsubProducts = GenericService.subscribe('products', (data) => setProducts(data));
    return () => {
      unsubRecipes();
      unsubProducts();
    };
  }, []);

  const addIngredient = () => {
    setIngredients([...ingredients, { productId: '', amount: 0, unitType: '' }]);
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const updateIngredient = (index: number, field: string, value: any) => {
    const newIngredients = [...ingredients];
    newIngredients[index][field] = value;
    
    if (field === 'productId') {
      const product = products.find(p => p.id === value);
      if (product) {
        // Only set unitType if it's empty
        if (!newIngredients[index].unitType) {
          newIngredients[index].unitType = product.unitType;
        }
      }
    }
    
    setIngredients(newIngredients);
  };

  const convertToProductUnit = (amount: number, fromUnit: string, toUnit: string) => {
    if (fromUnit === toUnit) return amount;
    
    // Weight
    if (fromUnit === 'gr' && toUnit === 'kg') return amount / 1000;
    if (fromUnit === 'kg' && toUnit === 'gr') return amount * 1000;
    
    // Volume
    if (fromUnit === 'ml' && toUnit === 'lt') return amount / 1000;
    if (fromUnit === 'lt' && toUnit === 'ml') return amount * 1000;
    
    return amount;
  };

  const calculateTotalMaterialCost = () => {
    return ingredients.reduce((total, ing) => {
      const product = products.find(p => p.id === ing.productId);
      if (product && ing.amount > 0) {
        const convertedAmount = convertToProductUnit(ing.amount, ing.unitType, product.unitType);
        return total + (product.unitCost * convertedAmount);
      }
      return total;
    }, 0);
  };

  const materialCost = calculateTotalMaterialCost();
  const totalProductionCost = materialCost + formData.packagingCost + formData.laborCost + formData.overheadCost;
  const costPerServing = formData.servings > 0 ? totalProductionCost / formData.servings : 0;
  const profit = formData.salePrice - totalProductionCost;
  const profitMargin = formData.salePrice > 0 ? (profit / formData.salePrice) * 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.salePrice <= 0 || ingredients.length === 0) {
      toast.error('Lütfen tarif adını, satış fiyatını ve en az bir malzemeyi girin.');
      return;
    }

    const recipeData = {
      ...formData,
      totalMaterialCost: materialCost,
      totalProductionCost,
      costPerServing,
      profit,
      profitMargin,
      ingredients // We'll store ingredients in the recipe doc for simplicity or handle subcollection
    };

    try {
      if (editingRecipe) {
        await GenericService.update('recipes', editingRecipe.id, recipeData);
        // In a real app we'd sync ingredients subcollection here
        toast.success('Tarif güncellendi.');
      } else {
        await GenericService.add('recipes', recipeData);
        toast.success('Tarif eklendi.');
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
      description: '',
      salePrice: 0,
      servings: 1,
      prepTime: 0,
      packagingCost: 0,
      laborCost: 0,
      overheadCost: 0,
    });
    setIngredients([]);
    setEditingRecipe(null);
  };

  const handleEdit = (recipe: any) => {
    setEditingRecipe(recipe);
    setFormData({
      name: recipe.name,
      description: recipe.description || '',
      salePrice: recipe.salePrice,
      servings: recipe.servings,
      prepTime: recipe.prepTime || 0,
      packagingCost: recipe.packagingCost || 0,
      laborCost: recipe.laborCost || 0,
      overheadCost: recipe.overheadCost || 0,
    });
    setIngredients(recipe.ingredients || []);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      toast.error('ID bulunamadı.');
      return;
    }

    try {
      await GenericService.delete('recipes', id);
      toast.success('Tarif silindi.');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Silinirken bir hata oluştu.');
    }
  };

  const filteredRecipes = recipes.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-bakery-dark italic">Tarifler</h2>
          <p className="text-bakery-muted font-bold tracking-widest uppercase text-[10px] opacity-60">Reçete & Maliyet Analizi</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger render={<Button className="bg-bakery-dark hover:bg-black text-white rounded-[20px] sm:rounded-[24px] shadow-2xl shadow-bakery-dark/10 gap-2 sm:gap-4 px-4 sm:px-8 py-3 sm:py-6 h-11 sm:h-auto font-bold text-[10px] sm:text-xs uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95" />}>
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Tarif Ekle
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] rounded-[32px] glass border-white/60 p-6 sm:p-10 max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-bakery-dark italic">{editingRecipe ? 'Tarifi Düzenle' : 'Yeni Tarif Ekle'}</DialogTitle>
                <DialogDescription className="text-bakery-muted font-medium">
                  Malzemeleri seçin, sistem maliyeti otomatik hesaplasın.
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Left Side: Basic Info & Ingredients */}
                <div className="space-y-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Tarif Adı *</label>
                      <Input 
                        value={formData.name} 
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Örn: Çilekli Magnolia"
                        className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Porsiyon Sayısı</label>
                        <Input 
                          type="number"
                          value={formData.servings} 
                          onChange={e => setFormData({ ...formData, servings: parseInt(e.target.value) || 0 })}
                          className="rounded-2xl border-white/40 h-10 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Hazırlık (Dakika)</label>
                        <Input 
                          type="number"
                          value={formData.prepTime} 
                          onChange={e => setFormData({ ...formData, prepTime: parseInt(e.target.value) || 0 })}
                          className="rounded-2xl border-white/40 h-10 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-bakery-dark tracking-widest uppercase flex items-center gap-2">
                        <ChefHat className="w-5 h-5 text-bakery-brown" />
                        Malzemeler
                      </h4>
                      <Button type="button" variant="ghost" size="sm" onClick={addIngredient} className="text-bakery-brown font-bold gap-1 hover:bg-bakery-brown/10 rounded-xl">
                        <Plus className="w-4 h-4" /> Malzeme Ekle
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      {ingredients.map((ing, index) => {
                        const product = products.find(p => p.id === ing.productId);
                        const convertedAmount = product ? convertToProductUnit(ing.amount, ing.unitType, product.unitType) : 0;
                        const cost = product ? (product.unitCost * convertedAmount) : 0;
                        return (
                          <div key={index} className="flex flex-col lg:flex-row items-start lg:items-end gap-3 bg-white/20 p-4 rounded-2xl border border-white/40 backdrop-blur-sm relative group/item">
                            <div className="flex-1 w-full space-y-2">
                              <label className="text-[9px] font-black uppercase tracking-widest text-bakery-muted ml-0.5 opacity-40">Malzeme</label>
                              <Select 
                                value={ing.productId} 
                                onValueChange={val => updateIngredient(index, 'productId', val)}
                              >
                                <SelectTrigger className="h-10 w-full rounded-xl bg-white/40 border-white/60 font-bold text-sm">
                                  <SelectValue placeholder="Seç...">
                                    {product ? product.name : undefined}
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent className="glass rounded-xl overflow-hidden mt-1">
                                  {products.map(p => (
                                    <SelectItem key={p.id} value={p.id} className="font-bold text-bakery-dark">
                                      {p.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid grid-cols-2 lg:flex gap-3 w-full lg:w-auto">
                              <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase tracking-widest text-bakery-muted ml-0.5 opacity-40">Miktar</label>
                                <Input 
                                  type="number"
                                  placeholder="0"
                                  value={ing.amount}
                                  onChange={e => updateIngredient(index, 'amount', parseFloat(e.target.value) || 0)}
                                  className="h-10 rounded-xl bg-white/40 border-white/60 font-bold text-sm text-center lg:w-32"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase tracking-widest text-bakery-muted ml-0.5 opacity-40">Birim</label>
                                <Select 
                                  value={ing.unitType} 
                                  onValueChange={val => updateIngredient(index, 'unitType', val)}
                                >
                                  <SelectTrigger className="h-10 rounded-xl bg-white/40 border-white/60 font-bold text-xs uppercase tracking-tighter lg:w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="glass rounded-xl border-white/20">
                                    <SelectItem value="kg">kg</SelectItem>
                                    <SelectItem value="gr">gr</SelectItem>
                                    <SelectItem value="lt">lt</SelectItem>
                                    <SelectItem value="ml">ml</SelectItem>
                                    <SelectItem value="adet">adet</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="flex lg:flex-col items-center lg:items-end justify-between lg:justify-center w-full lg:w-auto px-1 lg:mt-1">
                              <div className="text-left lg:text-right">
                                {product && ing.unitType !== product.unitType && (
                                  <p className="text-[8px] font-black text-bakery-brown uppercase opacity-60">
                                    ({convertedAmount.toFixed(3)} {product.unitType})
                                  </p>
                                )}
                                <label className="text-[9px] font-black uppercase tracking-widest text-bakery-muted opacity-40 lg:hidden block">Maliyet</label>
                                <p className="text-sm font-bold text-bakery-brown italic tabular-nums leading-none">₺{cost.toFixed(2)}</p>
                              </div>
                              <Button 
                                type="button" 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeIngredient(index)}
                                className="h-8 w-8 text-rose-500 hover:bg-rose-50 rounded-full lg:absolute lg:-top-3 lg:-right-3 lg:bg-white lg:border lg:border-red-100 lg:shadow-lg opacity-100 lg:opacity-0 group-hover/item:opacity-100 transition-all"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                      {ingredients.length === 0 && (
                        <div className="text-center py-10 border-2 border-dashed border-white/40 rounded-3xl bg-white/5">
                          <p className="text-xs text-bakery-muted font-bold uppercase tracking-widest italic">Henüz malzeme eklenmedi.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Side: Costs & Profitability */}
                <div className="space-y-8">
                  <div className="bg-bakery-dark/90 backdrop-blur-2xl rounded-[32px] p-8 text-white shadow-2xl space-y-6 relative overflow-hidden border border-white/10">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-bakery-brown opacity-20 blur-3xl -mr-16 -mt-16"></div>
                    
                    <h4 className="text-bakery-cream text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2 relative z-10">
                      <Calculator className="w-5 h-5" />
                      Maliyet & Kârlılık Analizi
                    </h4>
                    
                    <div className="space-y-4 relative z-10">
                      <div className="flex justify-between items-center text-sm border-b border-white/10 pb-3">
                        <span className="text-white/60 font-bold uppercase tracking-widest text-[10px]">Toplam Malzeme Maliyeti</span>
                        <span className="font-bold italic text-lg">₺{materialCost.toFixed(2)}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Paketleme (₺)</label>
                          <Input 
                            type="number"
                            value={formData.packagingCost}
                            onChange={e => setFormData({ ...formData, packagingCost: parseFloat(e.target.value) || 0 })}
                            className="h-10 bg-white/10 border-white/20 text-white rounded-xl focus:bg-white/20 font-bold"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-bold text-white/40 tracking-widest">İşçilik (₺)</label>
                          <Input 
                            type="number"
                            value={formData.laborCost}
                            onChange={e => setFormData({ ...formData, laborCost: parseFloat(e.target.value) || 0 })}
                            className="h-10 bg-white/10 border-white/20 text-white rounded-xl focus:bg-white/20 font-bold"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold text-white/40 tracking-widest">Genel Giderler (₺)</label>
                        <Input 
                          type="number"
                          value={formData.overheadCost}
                          onChange={e => setFormData({ ...formData, overheadCost: parseFloat(e.target.value) || 0 })}
                          className="h-10 bg-white/10 border-white/20 text-white rounded-xl focus:bg-white/20 w-full font-bold"
                        />
                      </div>

                      <Separator className="bg-white/10 my-4" />

                      <div className="flex justify-between items-center font-bold text-bakery-cream italic">
                        <span className="uppercase tracking-widest text-xs">Toplam Üretim Maliyeti</span>
                        <span className="text-3xl tabular-nums tracking-tight">₺{totalProductionCost.toFixed(2)}</span>
                      </div>
                      
                      <div className="bg-white/5 backdrop-blur-md p-6 rounded-[24px] border border-white/10 space-y-6 mt-6 shadow-inner">
                        <div className="space-y-3">
                          <label className="text-xs font-bold text-bakery-cream uppercase tracking-widest">Satış Fiyatı (₺) *</label>
                          <Input 
                            type="number"
                            value={formData.salePrice}
                            onChange={e => setFormData({ ...formData, salePrice: parseFloat(e.target.value) || 0 })}
                            className="h-14 bg-white border-white text-bakery-dark rounded-[18px] text-2xl font-bold italic shadow-xl"
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Net Kâr</p>
                            <p className={cn("text-xl font-bold italic tabular-nums mt-1", profit >= 0 ? "text-emerald-400" : "text-rose-400")}>₺{profit.toFixed(2)}</p>
                          </div>
                          <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Kâr Marjı</p>
                            <p className={cn("text-xl font-bold italic tabular-nums mt-1", profitMargin >= 0 ? "text-emerald-400" : "text-rose-400")}>%{profitMargin.toFixed(1)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter className="gap-3 pt-6 border-t border-white/20">
                <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-2xl font-bold h-12 px-8">İptal</Button>
                <Button type="submit" className="bg-bakery-brown hover:bg-bakery-dark text-white rounded-2xl font-bold h-12 px-12 shadow-xl shadow-bakery-brown/20 text-lg">Tarifi Kaydet</Button>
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
              placeholder="Tarif ya da ürün ara..." 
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
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted min-w-[200px]">Tarif / Bilgi</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Maliyet Durumu</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Satış & Kâr</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Verimlilik</TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-widest text-bakery-muted">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecipes.length > 0 ? (
                filteredRecipes.map((r) => {
                  return (
                    <TableRow key={r.id} className="group hover:bg-white/30 border-white/10 transition-all duration-300">
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-2xl bg-bakery-brown/10 flex items-center justify-center text-bakery-brown border border-bakery-brown/20 shadow-sm group-hover:scale-110 transition-transform shrink-0">
                            <ChefHat className="w-5 h-5 sm:w-7 sm:h-7" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-bakery-dark italic text-sm sm:text-lg leading-tight truncate">{r.name}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-[10px] bg-bakery-brown/10 text-bakery-brown font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">{r.servings} Por.</span>
                              <span className="text-[10px] bg-bakery-brown/10 text-bakery-brown font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">{r.prepTime} Dk.</span>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="text-[10px] text-bakery-muted font-bold uppercase tracking-widest opacity-60">Toplam Maliyet</p>
                          <p className="font-bold text-bakery-dark italic text-base">₺{r.totalProductionCost?.toFixed(2)}</p>
                          <p className="text-[10px] text-bakery-brown font-bold uppercase tracking-widest">₺{r.costPerServing?.toFixed(2)} / Por.</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-bold text-bakery-brown italic text-lg leading-none">₺{r.salePrice?.toFixed(2)}</p>
                          <div className="flex items-center gap-1.5 mt-2">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                            <p className="text-xs font-bold text-emerald-600 italic">₺{r.profit?.toFixed(2)} Kâr</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-2 w-32">
                          <div className="flex justify-between items-center text-[10px] font-bold text-bakery-muted uppercase tracking-widest">
                            <span>MARJ</span>
                            <span className={cn(
                              "italic",
                              r.profitMargin >= 50 ? "text-emerald-600" : r.profitMargin >= 30 ? "text-bakery-brown" : "text-red-500"
                            )}>%{Math.round(r.profitMargin)}</span>
                          </div>
                          <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden shadow-inner">
                            <div 
                              className={cn(
                                "h-full rounded-full transition-all duration-1000",
                                r.profitMargin >= 50 ? "bg-emerald-500" : r.profitMargin >= 30 ? "bg-bakery-brown" : "bg-red-500"
                              )} 
                              style={{ width: `${Math.min(r.profitMargin, 100)}%` }} 
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(r)} className="hover:bg-bakery-brown/10 text-bakery-brown rounded-xl h-10 w-10 border border-transparent hover:border-bakery-brown/20 transition-all">
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDelete(r.id);
                            }} 
                            className="hover:bg-red-50 text-red-600 rounded-xl h-10 w-10 border border-transparent hover:border-red-100 transition-all bg-white/50"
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
                  <TableCell colSpan={5} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-bakery-muted space-y-4">
                      <div className="w-20 h-20 bg-white/20 rounded-[32px] flex items-center justify-center backdrop-blur-md border border-white/40">
                        <ChefHat className="w-10 h-10 opacity-40" />
                      </div>
                      <p className="font-bold italic">Henüz tarif bulunmuyor.</p>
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

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
