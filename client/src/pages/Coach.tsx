import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, User, Bot, AtSign, Users, UserCircle, Globe, ChevronUp, Hash, Heart, Briefcase, HeartHandshake, GraduationCap } from 'lucide-react';
import { demoChat, mentionOptions, ChatMessage } from '@/lib/data';

const groupTags = [
  { id: 'family', name: '가족', icon: Heart, color: '#8B5CF6' },
  { id: 'work', name: '직장', icon: Briefcase, color: '#3B82F6' },
  { id: 'lover', name: '연인', icon: HeartHandshake, color: '#EC4899' },
  { id: 'friend', name: '친구', icon: Users, color: '#22C55E' },
  { id: 'mentor', name: '멘토', icon: GraduationCap, color: '#F59E0B' },
];

export default function Coach() {
  const [messages, setMessages] = useState<ChatMessage[]>(demoChat);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [showGroups, setShowGroups] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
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
    setShowGuide(false);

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
    if (userInput.includes('#가족') || userInput.includes('가족')) {
      return '가족 관계 분석 결과입니다.\n\n내 가정 (87%): 아내, 아들과의 관계가 매우 좋아요!\n\n원가족 (65%): 형과의 관계가 55%로 조금 낮아요.\n\n💡 이번 주말에 가족 식사를 제안해보세요!';
    }
    if (userInput.includes('#직장') || userInput.includes('직장')) {
      return '직장 관계 분석 결과입니다.\n\n현직 (62%): 김부장님, 이대리와 양호해요.\n\n전직 (55%): 전 팀장님과 60일 이상 연락이 없어요.\n\n💡 "요즘 어떻게 지내세요?" 한마디로 시작해보세요.';
    }
    if (userInput.includes('#연인') || userInput.includes('연인') || userInput.includes('수진')) {
      return '연인 관계: 42% (주의 필요)\n마지막 연락: 21일 전\n\n⚠️ 관계가 멀어지고 있어요.\n\n💡 "요즘 어때? 네 생각이 나서 연락했어!"';
    }
    if (userInput.includes('#친구') || userInput.includes('친구')) {
      return '친구 관계 분석 결과입니다.\n\n학창시절 (68%): 민수, 현우와 꾸준히 연락 중.\n\n취미 친구 (55%): 동호회 모임이 2달째 없어요.\n\n💡 이번 주에 모임을 잡아보세요!';
    }
    if (userInput.includes('@엄마') || userInput.includes('엄마')) {
      return '엄마와의 관계: 78% (양호)\n마지막 연락: 9일 전\n\n💡 짧은 안부 전화가 효과적이에요.\n\n"엄마, 요즘 어떻게 지내세요?"';
    }
    if (userInput.includes('전체') || userInput.includes('관계 현황')) {
      return '전체 관계 현황입니다.\n\n• 가족: 74% (양호)\n• 직장: 58% (보통)\n• 연인: 42% (주의)\n• 친구: 61% (보통)\n\n가장 시급: 연인 관계예요.';
    }
    if (userInput.includes('시간') || userInput.includes('우선순위')) {
      return '이번 주 우선순위:\n\n🔴 긴급: 수진 (연인) - 21일 연락 없음\n🟡 이번 주: 아들 1:1 시간, 형 연락\n🟢 이번 달: 장인어른, 전 팀장님';
    }
    return '💡 이렇게 물어보세요:\n• #가족 관계가 어때?\n• @엄마한테 뭐라고 연락하지?\n• 전체 관계 현황 알려줘';
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const handleMention = (name: string) => {
    setInput(prev => prev + `@${name} `);
    setShowMentions(false);
    setShowGroups(false);
    inputRef.current?.focus();
  };

  const handleGroupTag = (name: string) => {
    setInput(prev => prev + `#${name} `);
    setShowMentions(false);
    setShowGroups(false);
    inputRef.current?.focus();
  };

  return (
    <div 
      className="h-full flex flex-col overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, rgba(139,92,246,0.02) 0%, rgba(255,255,255,0) 100%)',
      }}
    >
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 py-2 shrink-0"
      >
        <div 
          className="flex items-center gap-2.5 p-2.5 rounded-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.5)',
            boxShadow: '0 2px 16px rgba(139,92,246,0.06)',
          }}
        >
          <div 
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
              boxShadow: '0 3px 12px rgba(139,92,246,0.3)',
            }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-[13px] font-bold text-foreground">AI 관계 코치</h1>
            <p className="text-[10px] text-foreground/50">관계 고민 상담</p>
          </div>
          <motion.button
            onClick={() => setShowGuide(!showGuide)}
            className="px-2.5 py-1 rounded-lg text-[10px] font-semibold"
            style={{ 
              background: 'rgba(139,92,246,0.1)',
              color: '#7C3AED',
            }}
            whileTap={{ scale: 0.95 }}
          >
            사용법
          </motion.button>
        </div>
      </motion.div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        <AnimatePresence>
          {showGuide && messages.length <= 2 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="mb-3 p-3 rounded-xl"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.7) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.6)',
                boxShadow: '0 4px 20px rgba(139,92,246,0.06)',
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                  <span className="text-[11px] font-bold text-foreground/80">이렇게 물어보세요</span>
                </div>
                <button onClick={() => setShowGuide(false)}>
                  <ChevronUp className="w-3.5 h-3.5 text-foreground/30" />
                </button>
              </div>

              <div className="space-y-1.5">
                <motion.div 
                  className="p-2 rounded-lg cursor-pointer flex items-center gap-2"
                  style={{ background: 'rgba(139,92,246,0.06)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickPrompt('#가족 관계 어때?')}
                >
                  <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)' }}>
                    <Hash className="w-3 h-3 text-violet-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-violet-600">그룹 태그</span>
                    <span className="text-[9px] text-foreground/40 ml-1.5">#가족, #직장, #연인...</span>
                  </div>
                </motion.div>

                <motion.div 
                  className="p-2 rounded-lg cursor-pointer flex items-center gap-2"
                  style={{ background: 'rgba(236,72,153,0.06)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickPrompt('@엄마 연락 언제 하지?')}
                >
                  <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: 'rgba(236,72,153,0.15)' }}>
                    <UserCircle className="w-3 h-3 text-pink-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-pink-600">개인 멘션</span>
                    <span className="text-[9px] text-foreground/40 ml-1.5">@엄마, @수진, @아들...</span>
                  </div>
                </motion.div>

                <motion.div 
                  className="p-2 rounded-lg cursor-pointer flex items-center gap-2"
                  style={{ background: 'rgba(59,130,246,0.06)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickPrompt('전체 관계 현황 알려줘')}
                >
                  <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.15)' }}>
                    <Globe className="w-3 h-3 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-blue-600">전체 질문</span>
                    <span className="text-[9px] text-foreground/40 ml-1.5">모든 관계 고민</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-3">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <div 
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                      boxShadow: '0 2px 8px rgba(139,92,246,0.25)',
                    }}
                  >
                    <Bot className="w-3 h-3 text-white" />
                  </div>
                )}
                <div
                  className="max-w-[78%] px-3 py-2 text-[12px] leading-[1.5]"
                  style={message.role === 'user' ? {
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
                    color: 'white',
                    borderRadius: '14px 14px 4px 14px',
                    boxShadow: '0 2px 10px rgba(139,92,246,0.2)',
                  } : {
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.75) 100%)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.6)',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                    borderRadius: '14px 14px 14px 4px',
                    color: 'rgba(0,0,0,0.8)',
                  }}
                >
                  {message.content.split('\n').map((line, i) => (
                    <p key={i} className={i > 0 ? 'mt-1' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
                {message.role === 'user' && (
                  <div 
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      background: 'rgba(0,0,0,0.05)',
                      border: '1px solid rgba(0,0,0,0.04)',
                    }}
                  >
                    <User className="w-3 h-3 text-foreground/50" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-2"
            >
              <div 
                className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                  boxShadow: '0 2px 8px rgba(139,92,246,0.25)',
                }}
              >
                <Bot className="w-3 h-3 text-white" />
              </div>
              <div 
                className="px-3 py-2 flex items-center gap-1"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.75) 100%)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255,255,255,0.6)',
                  borderRadius: '14px 14px 14px 4px',
                }}
              >
                {[0, 0.15, 0.3].map((delay, i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay }}
                    className="w-1.5 h-1.5 bg-violet-400 rounded-full"
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 pb-1.5 pt-1 shrink-0">
        <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-hide">
          {[
            { text: '#가족', color: '#8B5CF6' },
            { text: '@엄마', color: '#EC4899' },
            { text: '전체 현황', color: '#3B82F6' },
            { text: '우선순위', color: '#22C55E' },
          ].map((prompt, index) => (
            <motion.button
              key={index}
              onClick={() => handleQuickPrompt(prompt.text)}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-semibold whitespace-nowrap"
              style={{ 
                background: `${prompt.color}12`,
                color: prompt.color,
              }}
              whileTap={{ scale: 0.95 }}
              data-testid={`quick-prompt-${index}`}
            >
              {prompt.text}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-3 shrink-0">
        <AnimatePresence>
          {(showMentions || showGroups) && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mb-2 p-2 rounded-xl"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.6)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              }}
            >
              {showGroups ? (
                <>
                  <div className="flex items-center justify-between mb-1.5 px-0.5">
                    <span className="text-[10px] font-bold text-foreground/60">그룹</span>
                    <button onClick={() => { setShowGroups(false); setShowMentions(true); }} className="text-[9px] text-violet-500">
                      개인
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {groupTags.map(tag => (
                      <motion.button
                        key={tag.id}
                        onClick={() => handleGroupTag(tag.name)}
                        className="px-2 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1"
                        style={{ background: `${tag.color}10` }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <tag.icon className="w-3 h-3" style={{ color: tag.color }} />
                        <span style={{ color: tag.color }}>#{tag.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-1.5 px-0.5">
                    <span className="text-[10px] font-bold text-foreground/60">개인</span>
                    <button onClick={() => { setShowMentions(false); setShowGroups(true); }} className="text-[9px] text-pink-500">
                      그룹
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {mentionOptions.map(option => (
                      <motion.button
                        key={option.id}
                        onClick={() => handleMention(option.name)}
                        className="px-2 py-1 rounded-lg text-[10px] font-semibold text-pink-600"
                        style={{ background: 'rgba(236,72,153,0.08)' }}
                        whileTap={{ scale: 0.95 }}
                      >
                        @{option.name}
                      </motion.button>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div 
          className="flex items-center gap-1.5 p-1.5 rounded-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.75) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.6)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <motion.button
            onClick={() => { setShowGroups(!showGroups); setShowMentions(false); }}
            className="p-2 rounded-lg"
            style={{ background: showGroups ? 'rgba(139,92,246,0.12)' : 'transparent' }}
            whileTap={{ scale: 0.9 }}
            data-testid="group-button"
          >
            <Hash className="w-4 h-4" style={{ color: showGroups ? '#7C3AED' : 'rgba(0,0,0,0.3)' }} />
          </motion.button>
          <motion.button
            onClick={() => { setShowMentions(!showMentions); setShowGroups(false); }}
            className="p-2 rounded-lg"
            style={{ background: showMentions ? 'rgba(236,72,153,0.12)' : 'transparent' }}
            whileTap={{ scale: 0.9 }}
            data-testid="mention-button"
          >
            <AtSign className="w-4 h-4" style={{ color: showMentions ? '#EC4899' : 'rgba(0,0,0,0.3)' }} />
          </motion.button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="#그룹 @이름으로 질문하세요"
            className="flex-1 bg-transparent text-[12px] text-foreground placeholder:text-foreground/35 focus:outline-none"
            data-testid="coach-input"
          />
          <motion.button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-2 rounded-lg disabled:opacity-40"
            style={{
              background: input.trim() ? 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)' : 'rgba(0,0,0,0.04)',
              boxShadow: input.trim() ? '0 2px 8px rgba(139,92,246,0.25)' : 'none',
            }}
            whileTap={{ scale: 0.9 }}
            data-testid="send-button"
          >
            <Send className="w-4 h-4" style={{ color: input.trim() ? 'white' : 'rgba(0,0,0,0.25)' }} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
