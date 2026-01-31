import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, User, Bot, AtSign } from 'lucide-react';
import { demoChat, quickPrompts, mentionOptions, ChatMessage } from '@/lib/data';

export default function Coach() {
  const [messages, setMessages] = useState<ChatMessage[]>(demoChat);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: getAIResponse(input),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const getAIResponse = (userInput: string): string => {
    if (userInput.includes('연락')) {
      return '지금이 연락하기 좋은 타이밍이에요. 간단한 안부 인사로 시작해보세요:\n\n"요즘 어떻게 지내? 갑자기 네 생각이 나서 연락했어."';
    }
    if (userInput.includes('사과') || userInput.includes('미안')) {
      return '진심이 담긴 사과는 관계 회복에 큰 도움이 돼요. 이렇게 시작해보세요:\n\n"그때 내가 한 말이 계속 마음에 걸렸어. 진심으로 미안해."';
    }
    if (userInput.includes('선물') || userInput.includes('생일')) {
      return '상대방의 취향을 고려한 선물이 좋아요. 최근 대화에서 관심 보였던 것들을 떠올려보세요. 선물보다 함께하는 시간이 더 중요할 수 있어요.';
    }
    return '좋은 질문이에요. 관계에서 가장 중요한 건 진심을 담아 소통하는 거예요. 지금 고민되는 부분을 조금 더 구체적으로 말씀해주시면 더 맞춤 조언을 드릴 수 있어요.';
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const handleMention = (name: string) => {
    setInput(prev => prev + `@${name} `);
    setShowMentions(false);
    inputRef.current?.focus();
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 shrink-0 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">AI 관계 코치</h1>
            <p className="text-xs text-foreground/50">관계 고민을 함께 해결해요</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={`flex gap-2 mb-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-muted text-foreground rounded-bl-md'
                }`}
              >
                {message.content.split('\n').map((line, i) => (
                  <p key={i} className={i > 0 ? 'mt-2' : ''}>
                    {line}
                  </p>
                ))}
              </div>
              {message.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-foreground/70" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2 mb-4"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-muted px-4 py-3 rounded-2xl rounded-bl-md">
              <div className="flex gap-1">
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                  className="w-2 h-2 bg-foreground/50 rounded-full"
                />
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                  className="w-2 h-2 bg-foreground/50 rounded-full"
                />
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                  className="w-2 h-2 bg-foreground/50 rounded-full"
                />
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 pb-2 shrink-0">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {quickPrompts.map((prompt, index) => (
            <button
              key={index}
              onClick={() => handleQuickPrompt(prompt)}
              className="px-3 py-1.5 rounded-full bg-muted text-xs font-medium text-foreground/70 whitespace-nowrap hover:bg-muted/80 transition-colors"
              data-testid={`quick-prompt-${index}`}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-4 shrink-0">
        <AnimatePresence>
          {showMentions && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mb-2 p-2 bg-card rounded-xl border border-border/50 shadow-lg"
            >
              <div className="grid grid-cols-3 gap-1">
                {mentionOptions.map(option => (
                  <button
                    key={option.id}
                    onClick={() => handleMention(option.name)}
                    className="px-2 py-1.5 rounded-lg text-xs font-medium text-foreground/70 hover:bg-muted transition-colors text-left"
                  >
                    @{option.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 p-2 bg-muted rounded-2xl">
          <button
            onClick={() => setShowMentions(!showMentions)}
            className="p-2 rounded-full hover:bg-background/50 transition-colors"
            data-testid="mention-button"
          >
            <AtSign className="w-5 h-5 text-foreground/50" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="관계 고민을 물어보세요..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-foreground/40 focus:outline-none"
            data-testid="coach-input"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-2 rounded-full bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            data-testid="send-button"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
