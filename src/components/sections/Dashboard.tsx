import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  ChefHat, 
  AlertTriangle,
  Package,
  Calendar,
  Coins
} from 'lucide-react';
import { 
  Bar, 
  BarChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { useEffect, useState } from 'react';
import { GenericService } from '../../services/genericService';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { motion } from 'motion/react';

const data = [
  { name: 'Pzt', ciro: 4500, kar: 2100 },
  { name: 'Sal', ciro: 5200, kar: 2400 },
  { name: 'Çar', ciro: 4800, kar: 2200 },
  { name: 'Per', ciro: 6100, kar: 3100 },
  { name: 'Cum', ciro: 5500, kar: 2500 },
  { name: 'Cmt', ciro: 8200, kar: 4200 },
  { name: 'Paz', ciro: 7800, kar: 3900 },
];

const categoryData = [
  { name: 'Pastalar', value: 400, color: '#f59e0b' },
  { name: 'Kuru Pastalar', value: 300, color: '#d97706' },
  { name: 'İçecekler', value: 300, color: '#b45309' },
  { name: 'Sütlü Tatlılar', value: 200, color: '#92400e' },
];

export function Dashboard() {
  const [stats, setStats] = useState({
    productCount: 0,
    recipeCount: 0,
    avgProfitMargin: 0,
    totalMaterialValue: 0,
    monthlyRevenue: 0,
    monthlyNetProfit: 0,
    monthlyExpenses: 0
  });
  const [recentRecipes, setRecentRecipes] = useState<any[]>([]);

  useEffect(() => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const unsubProducts = GenericService.subscribe('products', (prods) => {
      setStats(prev => ({ 
        ...prev, 
        productCount: prods.length,
        totalMaterialValue: prods.reduce((sum: number, p: any) => sum + (p.purchasePrice || 0), 0)
      }));
    });

    const unsubRecipes = GenericService.subscribe('recipes', (recs) => {
      const avgMargin = recs.length > 0 
        ? recs.reduce((sum: number, r: any) => sum + (r.profitMargin || 0), 0) / recs.length 
        : 0;
      setStats(prev => ({ 
        ...prev, 
        recipeCount: recs.length,
        avgProfitMargin: avgMargin
      }));
      setRecentRecipes(recs.slice(0, 4));
    });

    const unsubSales = GenericService.subscribe('sales', (salesData) => {
      const thisMonthSales = salesData.filter((s: any) => s.date >= firstDayOfMonth);
      const revenue = thisMonthSales.reduce((sum: number, s: any) => sum + (s.totalAmount || 0), 0);
      const saleProfits = thisMonthSales.reduce((sum: number, s: any) => sum + (s.profit || 0), 0);
      
      setStats(prev => ({ 
        ...prev, 
        monthlyRevenue: revenue,
        monthlyNetProfit: saleProfits - prev.monthlyExpenses
      }));
    });

    const unsubExpenses = GenericService.subscribe('expenses', (expData) => {
      const thisMonthExp = expData.filter((e: any) => e.date >= firstDayOfMonth);
      const totalExp = thisMonthExp.reduce((sum: number, e: any) => sum + (e.amount || 0), 0);
      
      setStats(prev => ({ 
        ...prev, 
        monthlyExpenses: totalExp,
        monthlyNetProfit: (stats.monthlyRevenue || 0) - totalExp // This will be updated by sales listener too
      }));
    });

    return () => {
      unsubProducts();
      unsubRecipes();
      unsubSales();
      unsubExpenses();
    };
  }, []);

  return (
    <div className="space-y-12">
      {/* Welcome Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-4 border-b border-bakery-brown/10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-bakery-brown/10 text-bakery-brown text-[10px] font-black uppercase tracking-widest rounded-full">
              İşletme Özeti
            </span>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-[10px] text-bakery-muted font-black tracking-widest uppercase opacity-40">Canlı Finansal Takip</p>
            </div>
          </div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl sm:text-7xl font-black text-bakery-dark italic tracking-tighter leading-none"
          >
            Fırın <span className="text-emerald-600">Finans</span>
          </motion.h1>
          <p className="text-bakery-muted font-medium max-w-xl text-sm sm:text-base leading-relaxed">
            Bu ayki toplam satışlarınızdan giderler düşüldüğünde oluşan net tablonuz aşağıdadır.
          </p>
        </div>
        <div className="flex flex-col items-start lg:items-end gap-2">
          <div className="flex items-center gap-4 bg-white/40 p-3 rounded-2xl border border-white/60 shadow-sm backdrop-blur-xl">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-600">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="pr-4">
              <p className="text-[10px] text-bakery-muted font-black uppercase tracking-widest opacity-40">Dönem</p>
              <p className="text-sm font-bold text-bakery-dark capitalize">{format(new Date(), 'MMMM yyyy', { locale: tr })}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards Grid - 4 Column */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Toplam Gelir" 
          value={`₺${(stats.monthlyRevenue || 0).toLocaleString()}`} 
          change="Ciro" 
          isPositive={true}
          icon={DollarSign}
          color="bg-emerald-600"
          description="Bu ayki toplam satış tutarı"
        />
        <StatCard 
          title="Net Kâr" 
          value={`₺${((stats.monthlyRevenue || 0) - (stats.monthlyExpenses || 0)).toLocaleString()}`} 
          change="Kazanç" 
          isPositive={((stats.monthlyRevenue || 0) - (stats.monthlyExpenses || 0)) > 0}
          icon={TrendingUp}
          color="bg-bakery-dark"
          description="Giderler sonrası kalan tutar"
        />
        <StatCard 
          title="Toplam Gider" 
          value={`₺${(stats.monthlyExpenses || 0).toLocaleString()}`} 
          change="Maliyet" 
          isPositive={false}
          icon={TrendingDown}
          color="bg-rose-900"
          description="Dükkan ve ham madde giderleri"
        />
        <StatCard 
          title="Ürün Sayısı" 
          value={stats.productCount.toString()} 
          change="Kayıtlı" 
          isPositive={true}
          icon={Package}
          color="bg-bakery-brown"
          description="Envanterdeki ham maddeler"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Performance Chart - 8 Cols */}
        <div className="lg:col-span-8 glass-card p-6 sm:p-10 flex flex-col hover:shadow-2xl transition-all duration-700 min-h-[500px]">
          <div className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-2 h-6 bg-bakery-brown rounded-full"></div>
                <h3 className="text-2xl font-black text-bakery-dark italic tracking-tighter">Birim Maliyet & Kâr</h3>
              </div>
              <p className="text-[10px] text-bakery-muted font-black tracking-[0.2em] uppercase opacity-40 ml-4">En son güncellenen 7 reçete analizi</p>
            </div>
            <div className="flex items-center gap-6 px-6 py-3 bg-bakery-dark/[0.03] rounded-2xl border border-bakery-brown/5">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-bakery-brown"></div>
                <span className="text-[10px] font-black uppercase tracking-tighter">Maliyet</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-bakery-brown/20"></div>
                <span className="text-[10px] font-black uppercase tracking-tighter">Kâr</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 w-full mt-auto">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart 
                data={recentRecipes.length > 0 ? recentRecipes.map(r => ({ name: r.name, maliyet: r.totalProductionCost || 0, kar: r.profit || 0 })) : data} 
                margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
              >
                <XAxis 
                  dataKey="name" 
                  stroke="#795548" 
                  fontSize={10} 
                  fontWeight={900}
                  tickLine={false} 
                  axisLine={false}
                  dy={15}
                  letterSpacing="0.05em"
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: 'rgba(121, 85, 72, 0.05)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white/95 backdrop-blur-xl border border-bakery-brown/20 p-4 rounded-2xl shadow-2xl space-y-1">
                          <p className="font-black text-bakery-dark italic text-sm mb-2 border-b border-bakery-brown/10 pb-1">{payload[0].payload.name}</p>
                          <div className="flex justify-between items-center gap-8">
                            <span className="text-[10px] font-bold text-bakery-muted uppercase">Maliyet</span>
                            <span className="text-sm font-bold text-bakery-brown">₺{payload[0].value?.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center gap-8">
                            <span className="text-[10px] font-bold text-bakery-muted uppercase">Net Kâr</span>
                            <span className="text-sm font-bold text-emerald-600">₺{payload[1].value?.toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="maliyet" fill="#795548" radius={[12, 12, 12, 12]} barSize={40} />
                <Bar dataKey="kar" fill="#faedcd" radius={[12, 12, 12, 12]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Marj Monitor - 4 Cols */}
        <div className="lg:col-span-4 glass-card p-6 sm:p-8 flex flex-col">
          <div className="mb-8">
            <h3 className="text-xl font-black text-bakery-dark italic tracking-tighter">Marj Monitörü</h3>
            <p className="text-[10px] text-bakery-muted font-black tracking-[0.2em] uppercase opacity-40 mt-1.5">Kârlılık Oranları</p>
          </div>
          <div className="flex-1 space-y-6">
            {recentRecipes.length > 0 ? recentRecipes.map((recipe) => (
              <div key={recipe.id} className="space-y-2 group">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full transition-all group-hover:scale-150",
                      recipe.profitMargin > 40 ? "bg-emerald-500" : "bg-bakery-brown"
                    )}></div>
                    <span className="text-xs font-bold text-bakery-dark group-hover:italic">{recipe.name}</span>
                  </div>
                  <span className={cn(
                    "text-[10px] font-black px-2 py-0.5 rounded-lg",
                    recipe.profitMargin > 40 ? "bg-emerald-50 text-emerald-600" : "bg-bakery-brown/10 text-bakery-brown"
                  )}>%{Math.round(recipe.profitMargin)}</span>
                </div>
                <div className="w-full h-2 bg-bakery-dark/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(recipe.profitMargin || 0, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      (recipe.profitMargin || 0) > 40 ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]" : "bg-bakery-brown shadow-[0_0_10px_rgba(121,85,72,0.3)]"
                    )}
                  />
                </div>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-bakery-brown/20 flex items-center justify-center">
                  <ChefHat className="w-8 h-8 text-bakery-brown" />
                </div>
                <p className="text-xs font-bold italic">Henüz tarif eklenmemiş</p>
              </div>
            )}
          </div>
          <div className="mt-8 pt-6 border-t border-bakery-brown/10">
            <button className="w-full py-3 bg-bakery-dark text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-bakery-brown transition-colors shadow-lg shadow-bakery-dark/20">
              Tüm Detayları Gör
            </button>
          </div>
        </div>
      </div>

      <div className="pt-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="flex -space-x-3">
             <div className="w-8 h-8 rounded-full bg-emerald-500/20 border-2 border-white flex items-center justify-center text-emerald-600">
               <TrendingUp className="w-4 h-4" />
             </div>
             <div className="w-8 h-8 rounded-full bg-emerald-500/10 border-2 border-white flex items-center justify-center text-emerald-500">
               <TrendingUp className="w-4 h-4" />
             </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-bakery-dark italic leading-none">Verimlilik Liderleri</h3>
            <p className="text-[10px] text-bakery-muted font-black uppercase tracking-widest opacity-40 mt-1">Kâr oranı en yüksek tarifleriniz</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentRecipes.sort((a, b) => b.profitMargin - a.profitMargin).map((recipe, idx) => (
            <motion.div 
              key={recipe.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-6 flex flex-col items-center text-center space-y-4 hover:border-emerald-300 hover:-translate-y-2 transition-all relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
                <DollarSign className="w-16 h-16 -mr-4 -mt-4 text-emerald-600" />
              </div>
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner group-hover:rotate-12 transition-transform">
                <TrendingUp className="w-7 h-7" />
              </div>
              <div className="relative">
                <h4 className="font-bold text-bakery-dark italic text-lg truncate w-full max-w-[180px]">{recipe.name}</h4>
                <div className="mt-1 flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest">%{Math.round(recipe.profitMargin)} VERİMLİLİK</p>
                </div>
              </div>
              <div className="pt-4 border-t border-bakery-brown/10 w-full grid grid-cols-2 gap-4">
                <div className="text-left">
                  <p className="text-[8px] font-black text-bakery-muted uppercase">Maliyet</p>
                  <p className="text-xs font-bold text-bakery-dark italic">₺{(recipe.totalProductionCost || 0).toFixed(1)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-black text-bakery-muted uppercase">Net Kâr</p>
                  <p className="text-xs font-bold text-emerald-600 italic">₺{(recipe.profit || 0).toFixed(1)}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, change, isPositive, icon: Icon, color, description }: any) {
  return (
    <div className="glass-card group hover:-translate-y-2 overflow-hidden transition-all duration-500 relative">
      {/* Background Decor */}
      <div className={cn("absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-[0.03] transition-all duration-700 group-hover:scale-150 group-hover:opacity-[0.07]", color)}></div>
      
      <div className="p-6 sm:p-8 relative">
        <div className="flex items-start justify-between mb-8">
          <div className={cn("w-14 h-14 rounded-2xl text-white shadow-xl flex items-center justify-center transition-all duration-500 group-hover:rotate-6 group-hover:scale-110", color)}>
            <Icon className="w-7 h-7" />
          </div>
          <div className={cn(
            "flex items-center text-[10px] font-black px-3 py-1.5 rounded-xl backdrop-blur-md border transition-all duration-500 group-hover:px-4",
            isPositive 
              ? "bg-emerald-50/50 text-emerald-600 border-emerald-100/50" 
              : "bg-rose-50/50 text-rose-600 border-rose-100/50"
          )}>
            {isPositive ? <TrendingUp className="w-3 h-3 mr-1.5" /> : <TrendingDown className="w-3 h-3 mr-1.5" />}
            {change}
          </div>
        </div>
        
        <div className="space-y-1">
          <h3 className="text-bakery-muted text-[10px] font-black uppercase tracking-widest leading-none opacity-60 group-hover:opacity-100 transition-opacity">
            {title}
          </h3>
          <p className="text-3xl sm:text-4xl font-black text-bakery-dark tabular-nums italic leading-none tracking-tighter">
            {value}
          </p>
          <p className="text-[10px] text-bakery-muted font-medium pt-2 italic">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
