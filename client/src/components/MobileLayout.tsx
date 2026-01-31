import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Users, LayoutDashboard, Sparkles, User } from 'lucide-react';

export type TabType = 'home' | 'people' | 'alerts' | 'coach' | 'profile';
export type AlertsSubTab = 'overview' | 'notifications' | 'events';

export interface NavigationState {
  tab: TabType;
  personId?: string;
  alertsSubTab?: AlertsSubTab;
}

interface MobileLayoutProps {
  children: (navState: NavigationState, setNavState: (state: NavigationState) => void) => React.ReactNode;
}

const tabs = [
  { id: 'home' as const, icon: Home, label: '홈' },
  { id: 'people' as const, icon: Users, label: '관계' },
  { id: 'alerts' as const, icon: LayoutDashboard, label: '대시보드' },
  { id: 'coach' as const, icon: Sparkles, label: '코치' },
  { id: 'profile' as const, icon: User, label: '프로필' },
];

export default function MobileLayout({ children }: MobileLayoutProps) {
  const [navState, setNavState] = useState<NavigationState>({ tab: 'home' });
  const activeTab = navState.tab;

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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-lg overflow-hidden flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
                  }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                    <path d="M12 3L4 9V20H9V14H15V20H20V9L12 3Z" fill="url(#houseGrad)" stroke="#fff" strokeWidth="0.5"/>
                    <path d="M9 7C9 7 10.5 5 12 5C13.5 5 15 7 15 7" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" fill="none"/>
                    <path d="M8 13C8 13 10 15 12 15C14 15 16 13 16 13" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
                    <defs>
                      <linearGradient id="houseGrad" x1="4" y1="3" x2="20" y2="20">
                        <stop offset="0%" stopColor="#F9A8D4"/>
                        <stop offset="100%" stopColor="#FB923C"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-purple-500 via-violet-500 to-pink-500 bg-clip-text text-transparent tracking-tight">
                  ONGI
                </span>
              </div>
              <motion.button
                onClick={() => setNavState({ tab: 'profile' })}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #EC4899 100%)',
                  boxShadow: '0 2px 8px rgba(139,92,246,0.3)',
                }}
                whileTap={{ scale: 0.95 }}
                data-testid="button-header-profile"
              >
                <User className="w-4 h-4 text-white" />
              </motion.button>
            </div>
          </header>
          
          <div className="flex-1 overflow-y-auto overflow-x-hidden pt-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${navState.personId || ''}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {children(navState, setNavState)}
              </motion.div>
            </AnimatePresence>
          </div>

          <nav className="h-20 bg-card/90 backdrop-blur-lg border-t border-border flex items-center justify-around px-2 shrink-0">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setNavState({ tab: tab.id })}
                  className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all ${
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  }`}
                  data-testid={`nav-${tab.id}`}
                >
                  <motion.div
                    animate={{ scale: isActive ? 1.1 : 1 }}
                    className={`p-1.5 rounded-full ${isActive ? 'bg-primary/10' : ''}`}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  <span className="text-[10px] font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
