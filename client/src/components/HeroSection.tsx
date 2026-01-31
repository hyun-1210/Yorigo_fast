import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { heroMessages } from '@/lib/data';
import { Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onScrollToHub: () => void;
  onScrollToNotifications: () => void;
}

export default function HeroSection({ onScrollToHub, onScrollToNotifications }: HeroSectionProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('좋은 아침이에요');
    else if (hour < 18) setGreeting('좋은 오후에요');
    else setGreeting('좋은 저녁이에요');
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % heroMessages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-5 pt-3 pb-2">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="mb-4"
      >
        <p className="text-[13px] text-foreground/50 font-medium">{greeting}</p>
        <h1 className="text-[22px] font-bold text-foreground tracking-tight mt-0.5">
          오늘의 관계 인사이트
        </h1>
      </motion.div>

      <motion.button
        onClick={onScrollToNotifications}
        className="w-full group"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        data-testid="hero-message"
      >
        <div 
          className="relative flex items-center gap-3 px-4 py-3.5 rounded-2xl overflow-hidden backdrop-blur-2xl transition-all duration-300 group-hover:scale-[1.015] group-active:scale-[0.985]"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
            boxShadow: '0 1px 20px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div 
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%)',
            }}
          />
          
          <motion.div
            className="relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgba(167,139,250,0.3) 0%, rgba(96,165,250,0.2) 100%)',
              boxShadow: '0 2px 12px rgba(167,139,250,0.2)',
            }}
            animate={{ 
              boxShadow: [
                '0 2px 12px rgba(167,139,250,0.2)',
                '0 2px 20px rgba(167,139,250,0.35)',
                '0 2px 12px rgba(167,139,250,0.2)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles className="w-4 h-4 text-white/90" />
          </motion.div>
          
          <div className="relative flex-1 min-w-0 text-left">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentMessageIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="text-[14px] font-medium text-foreground/85 leading-snug"
              >
                {heroMessages[currentMessageIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="relative flex gap-1">
            {heroMessages.map((_, idx) => (
              <motion.div
                key={idx}
                className="w-1 h-1 rounded-full"
                style={{
                  background: idx === currentMessageIndex 
                    ? 'rgba(255,255,255,0.7)' 
                    : 'rgba(255,255,255,0.2)',
                }}
                animate={{
                  scale: idx === currentMessageIndex ? 1.2 : 1,
                }}
                transition={{ duration: 0.2 }}
              />
            ))}
          </div>
        </div>
      </motion.button>
    </div>
  );
}
