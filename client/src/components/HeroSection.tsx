import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { heroMessages } from '@/lib/data';
import { Sparkles, ChevronRight } from 'lucide-react';

interface HeroSectionProps {
  onScrollToHub: () => void;
  onScrollToNotifications: () => void;
}

export default function HeroSection({ onScrollToHub, onScrollToNotifications }: HeroSectionProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    const message = heroMessages[currentMessageIndex];
    let charIndex = 0;
    setDisplayText('');
    setIsTyping(true);

    const typeInterval = setInterval(() => {
      if (charIndex < message.length) {
        setDisplayText(message.slice(0, charIndex + 1));
        charIndex++;
      } else {
        setIsTyping(false);
        clearInterval(typeInterval);
        
        setTimeout(() => {
          setCurrentMessageIndex((prev) => (prev + 1) % heroMessages.length);
        }, 3000);
      }
    }, 35);

    return () => clearInterval(typeInterval);
  }, [currentMessageIndex]);

  return (
    <div className="px-4 pt-2 pb-3">
      <motion.button
        onClick={onScrollToHub}
        className="w-full group"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        data-testid="hero-message"
      >
        <div 
          className="relative flex items-center gap-3 p-3.5 rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(168, 85, 247, 0.08) 50%, rgba(139, 92, 246, 0.12) 100%)',
          }}
        >
          <div 
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(168, 85, 247, 0.15) 50%, rgba(139, 92, 246, 0.2) 100%)',
            }}
          />
          
          <div 
            className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
            style={{ 
              background: 'linear-gradient(180deg, #8B5CF6 0%, #A855F7 50%, #8B5CF6 100%)' 
            }}
          />
          
          <div 
            className="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ 
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.4) 0%, rgba(168, 85, 247, 0.25) 100%)',
              boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
            }}
          >
            <Sparkles className="w-5 h-5 text-purple-400" />
          </div>
          
          <div className="relative flex-1 min-w-0 text-left">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-400">
                AI Insight
              </span>
              <div className="flex gap-1">
                {heroMessages.map((_, idx) => (
                  <div 
                    key={idx}
                    className="w-1 h-1 rounded-full transition-all duration-300"
                    style={{
                      background: idx === currentMessageIndex 
                        ? 'linear-gradient(135deg, #8B5CF6, #A855F7)' 
                        : 'rgba(139, 92, 246, 0.3)'
                    }}
                  />
                ))}
              </div>
            </div>
            <p className="text-sm font-medium text-foreground leading-snug line-clamp-1">
              {displayText}
              {isTyping && (
                <span 
                  className="inline-block w-0.5 h-4 ml-0.5 animate-pulse rounded-full"
                  style={{ background: 'linear-gradient(180deg, #8B5CF6, #A855F7)' }}
                />
              )}
            </p>
          </div>
          
          <div 
            className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5"
            style={{ 
              background: 'rgba(139, 92, 246, 0.2)',
            }}
          >
            <ChevronRight className="w-4 h-4 text-purple-400" />
          </div>
        </div>
      </motion.button>
    </div>
  );
}
