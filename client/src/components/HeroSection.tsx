import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { heroMessages } from '@/lib/data';
import { ChevronRight } from 'lucide-react';

interface HeroSectionProps {
  onScrollToHub: () => void;
  onScrollToNotifications: () => void;
}

export default function HeroSection({ onScrollToHub, onScrollToNotifications }: HeroSectionProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % heroMessages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-4 pt-2 pb-3">
      <motion.button
        onClick={onScrollToNotifications}
        className="w-full group"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        data-testid="hero-message"
      >
        <div 
          className="relative flex items-center gap-3 px-4 py-3 rounded-2xl overflow-hidden backdrop-blur-xl transition-all duration-500 ease-out group-hover:scale-[1.02] group-active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.05) 100%)',
            boxShadow: '0 2px 16px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.15)',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div 
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.08) 100%)',
            }}
          />
          
          <div className="relative flex-1 min-w-0 text-left">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentMessageIndex}
                initial={{ opacity: 0, filter: 'blur(4px)', y: 8 }}
                animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                exit={{ opacity: 0, filter: 'blur(4px)', y: -8 }}
                transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="text-sm font-medium text-foreground/90 leading-relaxed line-clamp-1"
              >
                {heroMessages[currentMessageIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
          
          <motion.div 
            className="relative w-7 h-7 rounded-full flex items-center justify-center shrink-0"
            style={{ 
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
            whileHover={{ x: 2 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <ChevronRight className="w-4 h-4 text-foreground/60" />
          </motion.div>
        </div>
      </motion.button>
    </div>
  );
}
