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
        className="w-full flex items-center gap-2 group"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        data-testid="hero-message"
      >
        <div className="flex-1 min-w-0 text-left">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentMessageIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className="text-sm font-medium text-foreground leading-relaxed line-clamp-1"
            >
              {heroMessages[currentMessageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
        
        <div 
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all group-hover:translate-x-0.5"
          style={{ 
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(168, 85, 247, 0.15) 100%)',
          }}
        >
          <ChevronRight className="w-4 h-4 text-purple-500" />
        </div>
      </motion.button>
    </div>
  );
}
