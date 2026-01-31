import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { demoChat, quickPrompts, mentionOptions, type ChatMessage } from '@/lib/data';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Send, Sparkles, AtSign } from 'lucide-react';
import { sendMessageToCoach } from '@/lib/coachApi';
import { useCreateChatSession, useCreateChatMessage } from '@/hooks/useRelationships';
import { queryClient } from '@/lib/queryClient';

interface LocalMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tags?: string[];
}

export default function CoachChat() {
  const [messages, setMessages] = useState<LocalMessage[]>(demoChat.map(m => ({
    id: m.id,
    role: m.role as 'user' | 'assistant',
    content: m.content,
    tags: m.tags
  })));
  const [inputValue, setInputValue] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  const createSession = useCreateChatSession();
  const createMessage = useCreateChatMessage();

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    if (value.endsWith('@')) {
      setShowMentions(true);
    } else if (!value.includes('@')) {
      setShowMentions(false);
    }
  };

  const handleMentionSelect = (mention: typeof mentionOptions[0]) => {
    const newValue = inputValue.replace(/@$/, '');
    setInputValue(newValue);
    setSelectedTags([...selectedTags, mention.name]);
    setShowMentions(false);
    inputRef.current?.focus();
  };

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter(t => t !== tag));
  };

  const handleSend = async () => {
    if (!inputValue.trim() && selectedTags.length === 0) return;

    const userMessage: LocalMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue,
      tags: selectedTags.length > 0 ? selectedTags : undefined
    };

    const currentInput = inputValue;
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setSelectedTags([]);
    setIsTyping(true);

    try {
      let currentSessionId: string | null = sessionId;
      
      if (!currentSessionId) {
        const preview = currentInput.slice(0, 30) + (currentInput.length > 30 ? '...' : '');
        const newSession = await createSession.mutateAsync({ preview });
        if (!newSession?.id) {
          throw new Error('Failed to create chat session');
        }
        currentSessionId = newSession.id;
        setSessionId(currentSessionId);
      }
      
      if (!currentSessionId) {
        throw new Error('Session ID is required');
      }
      
      await createMessage.mutateAsync({
        sessionId: currentSessionId,
        role: 'user',
        content: currentInput,
      });
      
      const aiResponseContent = await sendMessageToCoach(currentInput, messages.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content
      })));
      
      const response: LocalMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: aiResponseContent
      };
      setMessages(prev => [...prev, response]);
      
      await createMessage.mutateAsync({
        sessionId: currentSessionId,
        role: 'assistant',
        content: aiResponseContent,
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
    } catch (error) {
      console.error('Chat error:', error);
      const errorResponse: LocalMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: '죄송해요, 잠시 문제가 생겼어요. 다시 시도해주세요.'
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt);
    inputRef.current?.focus();
  };

  return (
    <div className="px-4 py-6">
      <Card className="overflow-hidden">
        <CardHeader className="p-4 pb-2 flex flex-row items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">ONGI 코치와 대화</h2>
        </CardHeader>
        <CardContent className="p-4 pt-2">
          <div 
            ref={chatContainerRef}
            className="h-[240px] overflow-y-auto space-y-3 mb-4 pr-1"
            data-testid="chat-messages"
          >
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-muted text-foreground rounded-bl-md'
                  }`}
                >
                  {message.tags && message.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-1">
                      {message.tags.map(tag => (
                        <span 
                          key={tag}
                          className="text-xs bg-white/20 px-1.5 py-0.5 rounded"
                        >
                          @{tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </motion.div>
            ))}
            
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-typing" style={{ animationDelay: '0s' }} />
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-typing" style={{ animationDelay: '0.2s' }} />
                    <span className="w-2 h-2 bg-muted-foreground rounded-full animate-typing" style={{ animationDelay: '0.4s' }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {quickPrompts.map((prompt, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => handleQuickPrompt(prompt)}
                data-testid={`quick-prompt-${i}`}
              >
                {prompt}
              </Button>
            ))}
          </div>

          <div className="relative">
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {selectedTags.map(tag => (
                  <Badge 
                    key={tag} 
                    variant="secondary"
                    className="gap-1 cursor-pointer"
                    onClick={() => removeTag(tag)}
                    data-testid={`button-remove-tag-${tag}`}
                  >
                    @{tag}
                    <span className="text-xs opacity-60">x</span>
                  </Badge>
                ))}
              </div>
            )}
            
            <div className="flex items-center gap-2 bg-muted/50 rounded-xl p-2 border border-border">
              <button 
                className="p-1.5 rounded-full hover:bg-muted transition-colors"
                onClick={() => setShowMentions(!showMentions)}
                data-testid="button-mention"
              >
                <AtSign className="w-5 h-5 text-muted-foreground" />
              </button>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="@엄마 요즘 연락이 뜸한데..."
                className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-muted-foreground"
                data-testid="input-chat"
              />
              <Button 
                size="icon" 
                className="shrink-0 rounded-full h-8 w-8"
                onClick={handleSend}
                disabled={!inputValue.trim() && selectedTags.length === 0}
                data-testid="button-send"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>

            <AnimatePresence>
              {showMentions && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute bottom-full left-0 right-0 mb-2 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-10"
                >
                  <div className="p-2 max-h-[200px] overflow-y-auto">
                    <p className="text-xs text-muted-foreground px-2 py-1">대상 선택</p>
                    {mentionOptions.map(option => (
                      <button
                        key={option.id}
                        onClick={() => handleMentionSelect(option)}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-left"
                        data-testid={`mention-${option.id}`}
                      >
                        <span className="text-sm font-medium">{option.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {option.type === 'group' ? '그룹' : '개인'}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
