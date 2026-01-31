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
      return '가족 관계 분석 결과입니다.\n\n내 가정 (87%): 아내, 아들과의 관계가 매우 좋아요!\n\n원가족 (65%): 형과의 관계가 55%로 조금 낮아요. 한 달에 한 번 연락해보세요.\n\n확장가족 (72%): 장인어른께 30일 이상 연락이 없어요.\n\n💡 이번 주말에 가족 식사 자리를 만들어보는 건 어떨까요?';
    }
    if (userInput.includes('#직장') || userInput.includes('직장')) {
      return '직장 관계 분석 결과입니다.\n\n현직 (62%): 김부장님, 이대리, 박과장과의 관계는 양호해요.\n\n전직 (55%): 전 팀장님과 60일 이상 연락이 없어요. 커리어 네트워크 유지를 위해 분기 1회 안부 연락을 권장해요.\n\n💡 제안: "요즘 어떻게 지내세요? 커피 한 잔 하면서 근황 나누면 좋겠습니다."';
    }
    if (userInput.includes('#연인') || userInput.includes('연인') || userInput.includes('수진')) {
      return '연인 관계 분석 결과입니다.\n\n현재 상태: 42% (주의 필요)\n마지막 연락: 21일 전\n\n⚠️ 관계가 멀어지고 있어요. 오늘 연락하는 게 좋을 것 같아요.\n\n💡 시작 멘트 제안:\n"요즘 어때? 갑자기 네 생각이 나서 연락했어. 이번 주에 시간 되면 만나자!"';
    }
    if (userInput.includes('#친구') || userInput.includes('친구')) {
      return '친구 관계 분석 결과입니다.\n\n학창시절 친구 (68%): 민수, 현우와는 꾸준히 연락하고 있어요.\n\n취미 친구 (55%): 동호회 모임이 2달째 없어요.\n\n💡 이번 주에 취미 모임을 잡아보는 건 어떨까요?';
    }
    if (userInput.includes('@엄마') || userInput.includes('엄마')) {
      return '엄마와의 관계 분석입니다.\n\n현재 상태: 78% (양호)\n마지막 연락: 9일 전\n관계 목표: 정기적 만남 (2주 1회)\n\n💡 엄마는 주로 건강과 가족 이야기를 좋아하세요. 짧은 안부 전화가 효과적이에요.\n\n추천 멘트: "엄마, 요즘 어떻게 지내세요? 이번 주말에 찾아뵐까요?"';
    }
    if (userInput.includes('전체') || userInput.includes('관계 현황')) {
      return '현재 전체 관계 현황을 분석해드릴게요.\n\n📊 카테고리별 상태:\n• 가족: 74% (양호)\n• 직장: 58% (보통)\n• 연인: 42% (주의)\n• 친구: 61% (보통)\n• 멘토: 65% (보통)\n\n가장 시급한 건 연인 관계예요. 오늘 연락해보시는 게 어떨까요?';
    }
    if (userInput.includes('시간') || userInput.includes('우선순위')) {
      return '이번 주 관계 우선순위를 알려드릴게요.\n\n🔴 긴급 (오늘)\n• 수진 (연인) - 21일 연락 없음\n\n🟡 이번 주\n• 아들 - 1:1 시간 2시간 필요\n• 형 - 14일 연락 없음\n\n🟢 이번 달\n• 장인어른 - 30일 연락 없음\n• 전 팀장님 - 네트워크 유지';
    }
    return '좋은 질문이에요! 관계에서 가장 중요한 건 진심을 담아 소통하는 거예요.\n\n💡 이렇게 물어보세요:\n• #가족 관계가 어때?\n• @엄마한테 뭐라고 연락하지?\n• 전체 관계 현황 알려줘\n\n구체적으로 말씀해주시면 더 맞춤 조언을 드릴게요!';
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
        background: 'linear-gradient(180deg, rgba(139,92,246,0.03) 0%, rgba(255,255,255,0) 100%)',
      }}
    >
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 py-3 shrink-0"
      >
        <div 
          className="flex items-center gap-3 p-3 rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.5)',
            boxShadow: '0 4px 24px rgba(139,92,246,0.08), inset 0 1px 0 rgba(255,255,255,0.6)',
          }}
        >
          <div 
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
              boxShadow: '0 4px 16px rgba(139,92,246,0.35)',
            }}
          >
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-[15px] font-bold text-foreground">AI 관계 코치</h1>
            <p className="text-[11px] text-foreground/50">관계 고민을 상담해드려요</p>
          </div>
          <motion.button
            onClick={() => setShowGuide(!showGuide)}
            className="px-3 py-1.5 rounded-xl text-[11px] font-semibold"
            style={{ 
              background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(99,102,241,0.08) 100%)',
              color: '#7C3AED',
              border: '1px solid rgba(139,92,246,0.15)',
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
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="mb-4 p-4 rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.7) 100%)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.6)',
                boxShadow: '0 8px 32px rgba(139,92,246,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-6 h-6 rounded-lg flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(99,102,241,0.1) 100%)' }}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                  </div>
                  <span className="text-[12px] font-bold text-foreground/80">이렇게 물어보세요</span>
                </div>
                <button onClick={() => setShowGuide(false)}>
                  <ChevronUp className="w-4 h-4 text-foreground/30" />
                </button>
              </div>

              <div className="space-y-2.5">
                <motion.div 
                  className="p-3 rounded-xl cursor-pointer"
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(139,92,246,0.06) 0%, rgba(139,92,246,0.02) 100%)',
                    border: '1px solid rgba(139,92,246,0.1)',
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickPrompt('#가족 관계 어때?')}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div 
                      className="w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.2) 0%, rgba(139,92,246,0.1) 100%)' }}
                    >
                      <Hash className="w-3.5 h-3.5 text-violet-500" />
                    </div>
                    <span className="text-[11px] font-bold text-violet-600">그룹 태그</span>
                    <span className="text-[10px] text-foreground/40">특정 관계 그룹에 대해</span>
                  </div>
                  <div className="flex gap-1.5 ml-8">
                    {groupTags.slice(0, 4).map(tag => (
                      <span 
                        key={tag.id}
                        className="px-2 py-0.5 rounded-full text-[9px] font-semibold"
                        style={{ 
                          background: `linear-gradient(135deg, ${tag.color}18 0%, ${tag.color}08 100%)`,
                          color: tag.color,
                          border: `1px solid ${tag.color}15`,
                        }}
                      >
                        #{tag.name}
                      </span>
                    ))}
                  </div>
                </motion.div>

                <motion.div 
                  className="p-3 rounded-xl cursor-pointer"
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(236,72,153,0.06) 0%, rgba(236,72,153,0.02) 100%)',
                    border: '1px solid rgba(236,72,153,0.1)',
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickPrompt('@엄마 요즘 연락 뜸한데 어떻게 할까?')}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div 
                      className="w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, rgba(236,72,153,0.2) 0%, rgba(236,72,153,0.1) 100%)' }}
                    >
                      <UserCircle className="w-3.5 h-3.5 text-pink-500" />
                    </div>
                    <span className="text-[11px] font-bold text-pink-600">개인 멘션</span>
                    <span className="text-[10px] text-foreground/40">특정 사람에 대해</span>
                  </div>
                  <div className="flex gap-1.5 ml-8">
                    {mentionOptions.slice(0, 4).map(person => (
                      <span 
                        key={person.id}
                        className="px-2 py-0.5 rounded-full text-[9px] font-semibold"
                        style={{ 
                          background: 'linear-gradient(135deg, rgba(236,72,153,0.15) 0%, rgba(236,72,153,0.08) 100%)',
                          color: '#EC4899',
                          border: '1px solid rgba(236,72,153,0.12)',
                        }}
                      >
                        @{person.name}
                      </span>
                    ))}
                  </div>
                </motion.div>

                <motion.div 
                  className="p-3 rounded-xl cursor-pointer"
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(59,130,246,0.06) 0%, rgba(59,130,246,0.02) 100%)',
                    border: '1px solid rgba(59,130,246,0.1)',
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickPrompt('전체 관계 현황 알려줘')}
                >
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.2) 0%, rgba(59,130,246,0.1) 100%)' }}
                    >
                      <Globe className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    <span className="text-[11px] font-bold text-blue-600">전체 질문</span>
                    <span className="text-[10px] text-foreground/40">모든 관계에 대한 고민</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <div 
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                      boxShadow: '0 4px 12px rgba(139,92,246,0.3)',
                    }}
                  >
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div
                  className="max-w-[80%] px-4 py-3 text-[14px] leading-[1.6]"
                  style={message.role === 'user' ? {
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
                    color: 'white',
                    borderRadius: '20px 20px 6px 20px',
                    boxShadow: '0 4px 16px rgba(139,92,246,0.25)',
                  } : {
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.75) 100%)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.6)',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
                    borderRadius: '20px 20px 20px 6px',
                    color: 'rgba(0,0,0,0.8)',
                  }}
                >
                  {message.content.split('\n').map((line, i) => (
                    <p key={i} className={i > 0 ? 'mt-2' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
                {message.role === 'user' && (
                  <div 
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.03) 100%)',
                      border: '1px solid rgba(0,0,0,0.05)',
                    }}
                  >
                    <User className="w-4 h-4 text-foreground/50" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <div 
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                  boxShadow: '0 4px 12px rgba(139,92,246,0.3)',
                }}
              >
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div 
                className="px-4 py-3 flex items-center gap-1.5"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.75) 100%)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255,255,255,0.6)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                  borderRadius: '20px 20px 20px 6px',
                }}
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: 0 }}
                  className="w-2 h-2 bg-violet-400 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }}
                  className="w-2 h-2 bg-violet-400 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }}
                  className="w-2 h-2 bg-violet-400 rounded-full"
                />
              </div>
            </motion.div>
          )}
        </div>

        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 pb-2 pt-1 shrink-0">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {[
            { text: '#가족 관계 어때?', color: '#8B5CF6' },
            { text: '@엄마 연락 언제?', color: '#EC4899' },
            { text: '전체 관계 현황', color: '#3B82F6' },
            { text: '시간 우선순위', color: '#22C55E' },
          ].map((prompt, index) => (
            <motion.button
              key={index}
              onClick={() => handleQuickPrompt(prompt.text)}
              className="px-3.5 py-2 rounded-xl text-[11px] font-semibold whitespace-nowrap"
              style={{ 
                background: `linear-gradient(135deg, ${prompt.color}15 0%, ${prompt.color}08 100%)`,
                color: prompt.color,
                border: `1px solid ${prompt.color}15`,
              }}
              whileTap={{ scale: 0.95 }}
              data-testid={`quick-prompt-${index}`}
            >
              {prompt.text}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-4 shrink-0">
        <AnimatePresence>
          {(showMentions || showGroups) && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              className="mb-3 p-3 rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.6)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
              }}
            >
              {showGroups ? (
                <>
                  <div className="flex items-center justify-between mb-2.5 px-1">
                    <span className="text-[11px] font-bold text-foreground/60">그룹 선택</span>
                    <button 
                      onClick={() => { setShowGroups(false); setShowMentions(true); }} 
                      className="text-[10px] font-semibold text-violet-500"
                    >
                      개인 멘션으로
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {groupTags.map(tag => (
                      <motion.button
                        key={tag.id}
                        onClick={() => handleGroupTag(tag.name)}
                        className="px-3 py-2 rounded-xl text-[11px] font-semibold flex items-center gap-2"
                        style={{ 
                          background: `linear-gradient(135deg, ${tag.color}12 0%, ${tag.color}06 100%)`,
                          border: `1px solid ${tag.color}12`,
                        }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <tag.icon className="w-3.5 h-3.5" style={{ color: tag.color }} />
                        <span style={{ color: tag.color }}>#{tag.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2.5 px-1">
                    <span className="text-[11px] font-bold text-foreground/60">개인 선택</span>
                    <button 
                      onClick={() => { setShowMentions(false); setShowGroups(true); }} 
                      className="text-[10px] font-semibold text-pink-500"
                    >
                      그룹 태그로
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {mentionOptions.map(option => (
                      <motion.button
                        key={option.id}
                        onClick={() => handleMention(option.name)}
                        className="px-3 py-2 rounded-xl text-[11px] font-semibold text-pink-600"
                        style={{ 
                          background: 'linear-gradient(135deg, rgba(236,72,153,0.1) 0%, rgba(236,72,153,0.05) 100%)',
                          border: '1px solid rgba(236,72,153,0.1)',
                        }}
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
          className="flex items-center gap-2 p-2 rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.75) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.6)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)',
          }}
        >
          <motion.button
            onClick={() => { setShowGroups(!showGroups); setShowMentions(false); }}
            className="p-2.5 rounded-xl transition-all"
            style={{ 
              background: showGroups 
                ? 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(139,92,246,0.08) 100%)' 
                : 'transparent',
            }}
            whileTap={{ scale: 0.9 }}
            data-testid="group-button"
          >
            <Hash className="w-5 h-5" style={{ color: showGroups ? '#7C3AED' : 'rgba(0,0,0,0.35)' }} />
          </motion.button>
          <motion.button
            onClick={() => { setShowMentions(!showMentions); setShowGroups(false); }}
            className="p-2.5 rounded-xl transition-all"
            style={{ 
              background: showMentions 
                ? 'linear-gradient(135deg, rgba(236,72,153,0.15) 0%, rgba(236,72,153,0.08) 100%)' 
                : 'transparent',
            }}
            whileTap={{ scale: 0.9 }}
            data-testid="mention-button"
          >
            <AtSign className="w-5 h-5" style={{ color: showMentions ? '#EC4899' : 'rgba(0,0,0,0.35)' }} />
          </motion.button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="#그룹 또는 @이름으로 질문해보세요"
            className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-foreground/35 focus:outline-none"
            data-testid="coach-input"
          />
          <motion.button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-2.5 rounded-xl disabled:opacity-40 transition-all"
            style={{
              background: input.trim() 
                ? 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)'
                : 'rgba(0,0,0,0.06)',
              boxShadow: input.trim() ? '0 4px 12px rgba(139,92,246,0.3)' : 'none',
            }}
            whileTap={{ scale: 0.9 }}
            data-testid="send-button"
          >
            <Send className="w-5 h-5" style={{ color: input.trim() ? 'white' : 'rgba(0,0,0,0.3)' }} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
