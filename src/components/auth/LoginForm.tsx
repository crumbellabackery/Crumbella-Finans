import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Coffee, UtensilsCrossed } from 'lucide-react';
import { motion } from 'motion/react';

export function LoginForm() {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bakery-dark relative overflow-hidden px-4">
      {/* Background Orbs for Frosted Effect */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-bakery-brown/30 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-bakery-cream/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-12">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-[32px] glass border-white/20 mb-6 shadow-2xl relative group"
          >
            <div className="absolute inset-0 bg-bakery-brown/10 rounded-[32px] blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <UtensilsCrossed className="w-12 h-12 text-bakery-cream relative z-10 drop-shadow-lg" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-5xl font-bold text-white tracking-tight leading-tight"
          >
            Crumbella <br />
            <span className="text-bakery-brown italic font-serif">Bakery</span>
          </motion.h1>
          
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-white/40 mt-4 font-bold uppercase tracking-[0.3em] text-[10px]"
          >
            Yönetim ve ERP Sistemi
          </motion.p>
        </div>

        <div className="glass-card p-1 pb-1">
          <Card className="bg-transparent border-none shadow-none">
            <CardHeader className="pt-10 pb-6">
              <CardTitle className="text-center text-white text-2xl font-bold italic">Hoş Geldiniz</CardTitle>
              <CardDescription className="text-center text-white/50 font-medium">
                Sisteme erişmek için Google hesabınızı kullanın.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 pb-12 px-10 flex flex-col items-center">
              <Button 
                onClick={handleLogin}
                className="w-full bg-white hover:bg-bakery-cream text-bakery-dark rounded-[20px] py-8 text-lg font-bold transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-4 shadow-2xl"
              >
                <svg className="w-6 h-6 shadow-sm" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google ile Giriş Yap
              </Button>
              
              <div className="mt-10 text-[10px] text-white/20 text-center font-bold uppercase tracking-[0.2em] space-y-2">
                <p>© 2026 CRUMBELLA BAKERY</p>
                <p>Tüm Hakları Saklıdır.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
}
