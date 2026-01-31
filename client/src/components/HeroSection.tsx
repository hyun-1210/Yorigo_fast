import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { heroMessages } from '@/lib/data';
import { Sparkles, Bell } from 'lucide-react';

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
        }, 4000);
      }
    }, 40);

    return () => clearInterval(typeInterval);
  }, [currentMessageIndex]);

  return (
    <div className="px-5 pt-6 pb-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <div className="min-h-[72px] flex items-center justify-center mb-4">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentMessageIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-lg font-medium leading-relaxed text-foreground"
              data-testid="hero-message"
            >
              {displayText}
              {isTyping && (
                <span className="inline-block w-0.5 h-5 bg-primary ml-1 animate-pulse" />
              )}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex gap-3 justify-center">
          <Button 
            onClick={onScrollToHub}
            className="gap-2"
            data-testid="button-view-map"
          >
            <Sparkles className="w-4 h-4" />
            내 관계 지도 보기
          </Button>
          <Button 
            variant="outline" 
            onClick={onScrollToNotifications}
            className="gap-2"
            data-testid="button-view-notifications"
          >
            <Bell className="w-4 h-4" />
            데모 알림 보기
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
