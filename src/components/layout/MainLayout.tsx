import React from 'react';
import { 
  BarChart3, 
  ChefHat, 
  Package, 
  ShoppingCart, 
  Wallet, 
  Settings, 
  Layers, 
  LogOut,
  UtensilsCrossed,
  Menu,
  X,
  LayoutDashboard
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { cn } from '../../lib/utils';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface MainLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function MainLayout({ children, activeTab, setActiveTab }: MainLayoutProps) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on tab change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [activeTab]);
  const menuItems = [
    { id: 'dashboard', label: 'Özet', icon: LayoutDashboard },
    { id: 'categories', label: 'Kategoriler', icon: Layers },
    { id: 'products', label: 'Ürünler', icon: Package },
    { id: 'recipes', label: 'Tarifler', icon: ChefHat },
    { id: 'sales', label: 'Satışlar', icon: ShoppingCart },
    { id: 'expenses', label: 'Giderler', icon: Wallet },
  ];

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.success('Başarıyla çıkış yapıldı.');
    } catch (error) {
      toast.error('Çıkış yapılırken bir hata oluştu.');
    }
  };

  return (
    <div className="flex h-screen bg-bakery-bg overflow-hidden relative">
      {/* Background Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-bakery-brown blur-[120px] opacity-10 rounded-full"></div>
      <div className="absolute bottom-[-5%] right-[-5%] w-[35%] h-[35%] bg-bakery-cream blur-[100px] opacity-20 rounded-full"></div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-bakery-dark/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-[85%] sm:w-80 glass border-r border-white/10 flex flex-col z-50 transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) transform lg:relative lg:translate-x-0 lg:w-72",
        isSidebarOpen ? "translate-x-0 shadow-[0_0_100px_rgba(0,0,0,0.2)]" : "-translate-x-full"
      )}>
        <div className="p-10 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-bakery-dark rounded-[24px] flex items-center justify-center text-white shadow-2xl rotate-[-3deg]">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-bakery-dark tracking-tighter leading-none italic">Crumbella</h1>
              <p className="text-[10px] text-bakery-brown font-black tracking-[0.4em] uppercase mt-1.5 opacity-40">System</p>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-3 text-bakery-muted hover:text-bakery-dark transition-all active:scale-90"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 lg:px-8 py-6 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-5 px-6 py-5 rounded-[22px] transition-all duration-500 group relative overflow-hidden",
                  isActive 
                    ? "text-bakery-dark font-black bg-white/50 shadow-sm translate-x-2" 
                    : "text-bakery-muted hover:text-bakery-dark hover:bg-white/20"
                )}
              >
                <Icon className={cn(
                  "w-5 h-5 transition-transform duration-700 group-hover:scale-125",
                  isActive ? "text-bakery-brown" : "text-bakery-muted"
                )} />
                <span className="text-sm font-bold tracking-tight">{item.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTabSlot"
                    className="absolute left-0 w-1.5 h-8 bg-bakery-brown rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-10 mt-auto">
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-4 text-bakery-muted hover:text-red-500 hover:bg-red-50/20 rounded-[22px] h-16 font-black tracking-tight"
            onClick={handleSignOut}
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Oturumu Kapat</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-6 left-6 right-6 h-18 glass rounded-[32px] border border-white/40 z-40 flex items-center justify-around px-2 shadow-[0_20px_50px_rgba(0,0,0,0.15)]">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 transition-all duration-500 relative py-2 px-2 min-w-[64px]",
                isActive ? "text-bakery-brown" : "text-bakery-muted"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 transition-transform duration-500",
                isActive ? "scale-110" : "scale-100"
              )} />
              <span className="text-[8px] font-black uppercase tracking-tight opacity-60 leading-none">{item.label.substring(0, 7)}</span>
              {isActive && (
                <motion.div 
                  layoutId="bottomTabSlot"
                  className="absolute -top-1 w-1 h-1 bg-bakery-brown rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10 w-full">
        <header className="h-16 lg:h-28 glass-header flex items-center justify-between px-6 lg:px-16 z-10">
          <div className="flex items-center gap-4 lg:gap-6">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-bakery-dark bg-white/20 rounded-xl active:scale-90 transition-transform shadow-sm"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="hidden sm:block text-2xl lg:text-3xl font-black text-bakery-dark italic tracking-tighter">
              {menuItems.find(i => i.id === activeTab)?.label || 'Panel'}
            </h2>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="hidden md:flex flex-col items-end mr-2">
              <span className="text-sm font-black text-bakery-dark tracking-tighter">{auth.currentUser?.displayName || 'Admin'}</span>
              <span className="text-[9px] text-bakery-muted font-black tracking-[0.3em] uppercase opacity-40">Administrator</span>
            </div>
            <div className="w-9 h-9 lg:w-14 lg:h-14 rounded-[16px] lg:rounded-[20px] p-0.5 bg-white shadow-xl overflow-hidden ring-1 ring-black/5">
              <img 
                src={auth.currentUser?.photoURL || `https://ui-avatars.com/api/?name=${auth.currentUser?.displayName || 'Admin'}&background=795548&color=fff`} 
                alt="Profile" 
                className="w-full h-full rounded-[18px] object-cover"
              />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-16 relative scroll-smooth overflow-x-hidden">
          <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 cubic-bezier(0.16, 1, 0.3, 1)">
            {children}
          </div>
          
          <footer className="mt-32 pb-16 flex flex-col items-center gap-8 text-[9px] text-bakery-muted font-black uppercase tracking-[0.5em] opacity-30">
            <div className="w-16 h-px bg-bakery-brown/20"></div>
            <div className="flex flex-col md:flex-row gap-6 md:gap-16 items-center text-center">
              <span>ESTABLISHED 2024</span>
              <span>CRUMBELLA NUCLEUS v2.5</span>
              <span>DEV-UNIT_01</span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
