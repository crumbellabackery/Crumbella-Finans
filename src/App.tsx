import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { useEffect } from 'react';
import { auth } from './lib/firebase';
import { useAuthStore } from './store/authStore';
import { Toaster } from './components/ui/sonner';
import { LoginForm } from './components/auth/LoginForm';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './components/sections/Dashboard';
import { Categories } from './components/sections/Categories';
import { Products } from './components/sections/Products';
import { Recipes } from './components/sections/Recipes';
import { Sales } from './components/sections/Sales';
import { Expenses } from './components/sections/Expenses';
import { useState } from 'react';

export default function App() {
  const { user, loading, setUser, setLoading } = useAuthStore();
  const [activeTab, setActiveTab ] = useState('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [setUser, setLoading]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-bakery-cream/30 backdrop-blur-xl">
        <div className="text-center">
          <div className="mb-6 h-16 w-16 animate-spin rounded-full border-4 border-bakery-brown/20 border-t-bakery-brown mx-auto shadow-xl"></div>
          <p className="text-bakery-dark font-bold italic text-lg animate-pulse tracking-widest uppercase">Crumbella...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginForm />
        <Toaster />
      </>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'categories': return <Categories />;
      case 'products': return <Products />;
      case 'recipes': return <Recipes />;
      case 'sales': return <Sales />;
      case 'expenses': return <Expenses />;
      default: return <Dashboard />;
    }
  };

  return (
    <MainLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
      <Toaster />
    </MainLayout>
  );
}
