import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles, MessageCircle } from 'lucide-react';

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
  { trigger: '연락', suggestion: '어떻게 연락하면 좋을까요?' },
  { trigger: '축하', suggestion: '어떤 선물이 좋을까요?' },
  { trigger: '생일', suggestion: '생일 메시지 추천해주세요' },
  { trigger: '만남', suggestion: '만남 장소 추천해주세요' },
  { trigger: '시간', suggestion: '시간 관리 팁을 알려주세요' },
  { trigger: '목표', suggestion: '목표 달성 방법을 알려주세요' },
];

export default function ChatInput({ onNavigateToCoach, notificationContext }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const getPlaceholder = () => {
    if (!notificationContext) {
      return '관계 고민을 물어보세요...';
    }
    
    // Find contextual suggestion based on notification content
    const notifText = notificationContext.message + notificationContext.cta;
    for (const { trigger, suggestion } of contextualSuggestions) {
      if (notifText.includes(trigger)) {
        return suggestion;
      }
    }
    
    // Default contextual placeholder
    if (notificationContext.groupName) {
      return `${notificationContext.groupName} 관계 조언 받기`;
    }
    return '이 상황에서 어떻게 하면 좋을까요?';
  };

  const getQuickAction = () => {
    if (!notificationContext) return null;
    
    const notifText = notificationContext.message;
    if (notifText.includes('연락')) return '연락 문구 추천받기';
    if (notifText.includes('생일') || notifText.includes('축하')) return '축하 메시지 작성하기';
    if (notifText.includes('목표') || notifText.includes('시간')) return '해결책 찾기';
    return '조언 받기';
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

  const quickAction = getQuickAction();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      {quickAction && (
        <motion.button
          onClick={onNavigateToCoach}
          className="w-full mb-2 px-3 py-2 rounded-xl flex items-center gap-2 text-left"
          style={{
            background: 'linear-gradient(135deg, rgba(167,139,250,0.15) 0%, rgba(96,165,250,0.1) 100%)',
            border: '1px solid rgba(167,139,250,0.2)',
          }}
          whileTap={{ scale: 0.98 }}
          data-testid="button-quick-action"
        >
          <MessageCircle className="w-4 h-4 text-violet-400 shrink-0" />
          <span className="text-[12px] text-violet-300 font-medium">{quickAction}</span>
        </motion.button>
      )}
      
      <form onSubmit={handleSubmit}>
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
              background: 'linear-gradient(135deg, rgba(167,139,250,0.25) 0%, rgba(96,165,250,0.15) 100%)',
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
            placeholder={getPlaceholder()}
            className="flex-1 bg-transparent border-none outline-none text-[14px] text-foreground placeholder:text-foreground/35"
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
      </form>
    </motion.div>
  );
}
