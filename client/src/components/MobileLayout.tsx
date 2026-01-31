import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, User } from 'lucide-react';

interface MobileLayoutProps {
  children: (activeTab: 'home' | 'profile') => React.ReactNode;
}

export default function MobileLayout({ children }: MobileLayoutProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'profile'>('home');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center p-4">
      <div 
        className="relative bg-background rounded-[2.5rem] shadow-2xl overflow-hidden border-8 border-slate-800"
        style={{
          width: '100%',
          maxWidth: '390px',
          height: '844px',
          maxHeight: 'calc(100vh - 32px)'
        }}
        data-testid="mobile-container"
      >
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-8 bg-black rounded-full z-50 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-slate-700 mr-8" />
        </div>
        
        <div className="h-full flex flex-col overflow-hidden pt-12">
          <header className="absolute top-12 left-0 right-0 z-40 px-5 py-3 bg-background/80 backdrop-blur-md">
            <div className="flex items-center">
              <span className="text-xl font-bold bg-gradient-to-r from-purple-500 via-violet-500 to-purple-600 bg-clip-text text-transparent tracking-tight">
                ANBU
              </span>
            </div>
          </header>
          
          <div className="flex-1 overflow-y-auto overflow-x-hidden pt-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: activeTab === 'home' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: activeTab === 'home' ? 20 : -20 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {children(activeTab)}
              </motion.div>
            </AnimatePresence>
          </div>

          <nav className="h-20 bg-card/90 backdrop-blur-lg border-t border-border flex items-center justify-around px-8 shrink-0">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
                activeTab === 'home' 
                  ? 'text-primary' 
                  : 'text-muted-foreground'
              }`}
              data-testid="nav-home"
            >
              <motion.div
                animate={{ scale: activeTab === 'home' ? 1.1 : 1 }}
                className={`p-2 rounded-full ${activeTab === 'home' ? 'bg-primary/10' : ''}`}
              >
                <Home className="w-6 h-6" />
              </motion.div>
              <span className="text-xs font-medium">홈</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
                activeTab === 'profile' 
                  ? 'text-primary' 
                  : 'text-muted-foreground'
              }`}
              data-testid="nav-profile"
            >
              <motion.div
                animate={{ scale: activeTab === 'profile' ? 1.1 : 1 }}
                className={`p-2 rounded-full ${activeTab === 'profile' ? 'bg-primary/10' : ''}`}
              >
                <User className="w-6 h-6" />
              </motion.div>
              <span className="text-xs font-medium">프로필</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
