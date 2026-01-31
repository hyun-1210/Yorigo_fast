import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';

interface NotificationContext {
  message: string;
  cta: string;
  groupName?: string;
}

interface ChatInputProps {
  onNavigateToCoach?: () => void;
  notificationContext?: NotificationContext | null;
}

const contextualSuggestions = [
  { trigger: '연락', placeholder: '연락 문구 추천받기', icon: '💬' },
  { trigger: '축하', placeholder: '축하 메시지 작성하기', icon: '🎉' },
  { trigger: '생일', placeholder: '생일 축하 메시지 추천받기', icon: '🎂' },
  { trigger: '만남', placeholder: '만남 장소 추천받기', icon: '📍' },
  { trigger: '시간', placeholder: '시간 관리 조언 받기', icon: '⏰' },
  { trigger: '목표', placeholder: '목표 달성 방법 알아보기', icon: '🎯' },
];

export default function ChatInput({ onNavigateToCoach, notificationContext }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const getContextualPlaceholder = () => {
    if (!notificationContext) {
      return '관계 고민을 물어보세요...';
    }
    
    const notifText = notificationContext.message + notificationContext.cta;
    for (const { trigger, placeholder } of contextualSuggestions) {
      if (notifText.includes(trigger)) {
        return placeholder;
      }
    }
    
    if (notificationContext.groupName) {
      return `${notificationContext.groupName} 관계 조언 받기`;
    }
    return '이 상황 해결책 찾기';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    if (onNavigateToCoach) {
      onNavigateToCoach();
    }
    setMessage('');
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (onNavigateToCoach) {
      onNavigateToCoach();
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <div 
        className="relative flex items-center gap-2 px-4 py-3 rounded-2xl transition-all duration-300"
        style={{
          background: isFocused
            ? 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.06) 100%)'
            : 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
          boxShadow: isFocused 
            ? '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.15)'
            : '0 2px 12px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.1)',
          border: isFocused 
            ? '1px solid rgba(167,139,250,0.3)'
            : '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <motion.div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #7C3AED 100%)',
            boxShadow: '0 2px 8px rgba(139, 92, 246, 0.4)',
          }}
          animate={isFocused ? {
            boxShadow: [
              '0 0 0 rgba(167,139,250,0)',
              '0 0 12px rgba(167,139,250,0.3)',
              '0 0 0 rgba(167,139,250,0)',
            ]
          } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Sparkles className="w-4 h-4 text-white/80" />
        </motion.div>

        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onFocus={handleFocus}
          onBlur={() => setIsFocused(false)}
          placeholder={getContextualPlaceholder()}
          className="flex-1 bg-transparent border-none outline-none text-[14px] text-foreground placeholder:text-foreground/50"
          data-testid="input-chat"
        />

        <motion.button
          type="submit"
          disabled={!message.trim()}
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200"
          style={{
            background: message.trim() 
              ? 'linear-gradient(135deg, #A78BFA 0%, #60A5FA 100%)'
              : 'rgba(255,255,255,0.08)',
            opacity: message.trim() ? 1 : 0.5,
          }}
          whileHover={message.trim() ? { scale: 1.05 } : {}}
          whileTap={message.trim() ? { scale: 0.95 } : {}}
          data-testid="button-send"
        >
          <Send className="w-4 h-4 text-white" />
        </motion.button>
      </div>
    </motion.form>
  );
}
