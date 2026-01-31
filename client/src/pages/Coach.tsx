import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, User, Bot, AtSign, TrendingUp, TrendingDown, AlertTriangle, Heart, Users, Briefcase, HeartHandshake, GraduationCap, Globe, Archive, ChevronDown, ChevronUp, Calendar, Gift, Clock, CalendarDays, Bell, ChevronRight, Cake, PartyPopper } from 'lucide-react';
import { demoChat, quickPrompts, mentionOptions, ChatMessage, relationshipGroups, upcomingEvents } from '@/lib/data';
import { useLocation } from 'wouter';

const categoryIcons: Record<string, any> = {
  'family': Heart,
  'work': Briefcase,
  'lover': HeartHandshake,
  'friend': Users,
  'mentor': GraduationCap,
  'social': Globe,
  'archive': Archive,
};

const eventTypeIcons: Record<string, any> = {
  'birthday': Cake,
  'anniversary': Heart,
  'meeting': Users,
  'reminder': Bell,
  'custom': PartyPopper,
};

const eventTypeColors: Record<string, string> = {
  'birthday': '#EC4899',
  'anniversary': '#EF4444',
  'meeting': '#3B82F6',
  'reminder': '#F59E0B',
  'custom': '#8B5CF6',
};

const insights = [
  {
    type: 'warning',
    category: '연인',
    color: 'hsl(340, 85%, 60%)',
    title: '연인 관계 주의 필요',
    description: '수진님과 21일째 연락이 없어요. 관계 만족도가 42%로 낮은 상태입니다.',
    action: '지금 연락하기',
    personId: 'gf',
  },
  {
    type: 'tip',
    category: '가족',
    color: 'hsl(255, 85%, 65%)',
    title: '아들과의 시간 확보하세요',
    description: '14세 사춘기 시기에 아버지와의 관계가 중요해요. 주 2시간 이상 1:1 시간을 권장합니다.',
    action: '활동 계획하기',
    personId: 'son',
  },
  {
    type: 'positive',
    category: '가족',
    color: 'hsl(255, 85%, 65%)',
    title: '내 가정 관계 양호',
    description: '배우자, 아들과의 관계 점수가 평균 87%로 건강해요. 지금처럼 유지하세요!',
    action: null,
    personId: null,
  },
  {
    type: 'tip',
    category: '직장',
    color: 'hsl(200, 85%, 50%)',
    title: '전직 관계 재점검',
    description: '전 팀장님과 60일 이상 연락이 없어요. 네트워크 유지를 위해 안부를 전해보세요.',
    action: '메시지 보내기',
    personId: 'ex-boss',
  },
];

export default function Coach() {
  const [messages, setMessages] = useState<ChatMessage[]>(demoChat);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [showDashboard, setShowDashboard] = useState(true);
  const [activeTab, setActiveTab] = useState<'insights' | 'events'>('insights');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, setLocation] = useLocation();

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
    setShowDashboard(false);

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
    if (userInput.includes('전체') || userInput.includes('관계')) {
      return '현재 전체 관계 현황을 분석해드릴게요.\n\n📊 카테고리별 상태:\n• 가족: 74% (양호) - 내 가정 관계가 특히 좋아요\n• 직장: 58% (보통) - 전직 관계 관리가 필요해요\n• 연인: 42% (주의) - 긴급 연락이 필요합니다\n• 친구: 61% (보통) - 취미 친구와의 만남 추천\n\n가장 시급한 건 연인 관계예요. 오늘 연락해보시는 게 어떨까요?';
    }
    if (userInput.includes('직장')) {
      return '직장 관계 분석 결과입니다.\n\n현직 (62%): 김부장님, 이대리, 박과장과의 관계는 양호해요.\n\n전직 (55%): 전 팀장님과 60일 이상 연락이 없어요. 커리어 네트워크 유지를 위해 분기 1회 안부 연락을 권장해요.\n\n💡 제안: "요즘 어떻게 지내세요? 커피 한 잔 하면서 근황 나누면 좋겠습니다."';
    }
    if (userInput.includes('가족')) {
      return '가족 관계 분석 결과입니다.\n\n내 가정 (87%): 아내, 아들과의 관계가 매우 좋아요!\n\n원가족 (65%): 형과의 관계가 55%로 조금 낮아요. 한 달에 한 번 연락해보세요.\n\n확장가족 (72%): 장인어른께 30일 이상 연락이 없어요.\n\n💡 이번 주말에 가족 식사 자리를 만들어보는 건 어떨까요?';
    }
    if (userInput.includes('연락')) {
      return '지금이 연락하기 좋은 타이밍이에요. 간단한 안부 인사로 시작해보세요:\n\n"요즘 어떻게 지내? 갑자기 네 생각이 나서 연락했어."';
    }
    if (userInput.includes('시간') || userInput.includes('우선순위')) {
      return '이번 주 관계 우선순위를 알려드릴게요.\n\n🔴 긴급 (오늘)\n• 수진 (연인) - 21일 연락 없음\n\n🟡 이번 주\n• 아들 - 1:1 시간 2시간 필요\n• 형 - 14일 연락 없음\n\n🟢 이번 달\n• 장인어른 - 30일 연락 없음\n• 전 팀장님 - 네트워크 유지';
    }
    return '좋은 질문이에요. 관계에서 가장 중요한 건 진심을 담아 소통하는 거예요. 지금 고민되는 부분을 조금 더 구체적으로 말씀해주시면 더 맞춤 조언을 드릴 수 있어요.\n\n💡 "전체 관계 현황", "가족 관계", "직장 관계", "시간 우선순위" 같은 질문을 해보세요!';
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

  const getCategoryStats = () => {
    return relationshipGroups.map(group => {
      const totalMembers = group.subCategories.reduce((sum, sub) => sum + sub.members.length, 0);
      const Icon = categoryIcons[group.id] || Users;
      return {
        ...group,
        totalMembers,
        Icon,
        trend: group.satisfaction > 60 ? 'up' : group.satisfaction < 50 ? 'down' : 'stable',
      };
    });
  };

  const categoryStats = getCategoryStats();
  const overallScore = Math.round(categoryStats.reduce((sum, c) => sum + c.satisfaction, 0) / categoryStats.length);
  
  const sortedEvents = [...upcomingEvents].sort((a, b) => a.daysUntil - b.daysUntil);

  const getDDayText = (days: number) => {
    if (days === 0) return 'D-Day';
    if (days < 0) return `D+${Math.abs(days)}`;
    return `D-${days}`;
  };

  const getDDayColor = (days: number) => {
    if (days <= 3) return '#EF4444';
    if (days <= 7) return '#F59E0B';
    if (days <= 14) return '#3B82F6';
    return '#6B7280';
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 shrink-0 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                boxShadow: '0 4px 12px rgba(139,92,246,0.3)',
              }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground">AI 관계 코치</h1>
              <p className="text-[11px] text-foreground/50">전체 관계를 관리해드려요</p>
            </div>
          </div>
          <motion.button
            onClick={() => setShowDashboard(!showDashboard)}
            className="px-2.5 py-1.5 rounded-lg flex items-center gap-1"
            style={{ background: 'rgba(139,92,246,0.1)' }}
            whileTap={{ scale: 0.95 }}
            data-testid="toggle-dashboard"
          >
            <span className="text-[10px] font-semibold text-violet-600">대시보드</span>
            {showDashboard ? (
              <ChevronUp className="w-3 h-3 text-violet-600" />
            ) : (
              <ChevronDown className="w-3 h-3 text-violet-600" />
            )}
          </motion.button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence>
          {showDashboard && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-border/30">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-foreground/60">전체 관계 점수</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl font-bold text-violet-600">{overallScore}%</span>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mb-3">
                  {categoryStats.slice(0, 4).map(cat => {
                    const Icon = cat.Icon;
                    return (
                      <motion.div
                        key={cat.id}
                        className="p-2 rounded-xl text-center"
                        style={{
                          background: `${cat.color}10`,
                          border: `1px solid ${cat.color}20`,
                        }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Icon className="w-4 h-4 mx-auto mb-1" style={{ color: cat.color }} />
                        <div className="text-[10px] font-medium text-foreground/70">{cat.name}</div>
                        <div className="text-xs font-bold" style={{ color: cat.color }}>{cat.satisfaction}%</div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="flex gap-1 p-0.5 rounded-xl mb-3" style={{ background: 'rgba(0,0,0,0.04)' }}>
                  {[
                    { id: 'insights', label: '알림', icon: Bell },
                    { id: 'events', label: '다가오는 일정', icon: CalendarDays },
                  ].map(tab => (
                    <motion.button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as 'insights' | 'events')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-medium transition-all"
                      style={{
                        background: activeTab === tab.id ? 'rgba(255,255,255,0.9)' : 'transparent',
                        color: activeTab === tab.id ? '#7C3AED' : 'rgba(0,0,0,0.5)',
                        boxShadow: activeTab === tab.id ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                      }}
                      whileTap={{ scale: 0.98 }}
                      data-testid={`tab-${tab.id}`}
                    >
                      <tab.icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </motion.button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {activeTab === 'insights' ? (
                    <motion.div
                      key="insights"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="space-y-2"
                    >
                      {insights.slice(0, 3).map((insight, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="p-3 rounded-xl"
                          style={{
                            background: insight.type === 'warning' 
                              ? 'rgba(239,68,68,0.08)' 
                              : insight.type === 'positive'
                              ? 'rgba(34,197,94,0.08)'
                              : `${insight.color}08`,
                            border: insight.type === 'warning'
                              ? '1px solid rgba(239,68,68,0.2)'
                              : insight.type === 'positive'
                              ? '1px solid rgba(34,197,94,0.2)'
                              : `1px solid ${insight.color}15`,
                          }}
                        >
                          <div className="flex items-start gap-2.5">
                            <div 
                              className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                              style={{ 
                                background: insight.type === 'warning' 
                                  ? 'rgba(239,68,68,0.15)' 
                                  : insight.type === 'positive'
                                  ? 'rgba(34,197,94,0.15)'
                                  : `${insight.color}15` 
                              }}
                            >
                              {insight.type === 'warning' ? (
                                <AlertTriangle className="w-3 h-3 text-red-500" />
                              ) : insight.type === 'positive' ? (
                                <Heart className="w-3 h-3 text-green-500" />
                              ) : (
                                <Sparkles className="w-3 h-3" style={{ color: insight.color }} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-[11px] font-semibold text-foreground">{insight.title}</span>
                                <span 
                                  className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                                  style={{ 
                                    background: `${insight.color}15`,
                                    color: insight.color,
                                  }}
                                >
                                  {insight.category}
                                </span>
                              </div>
                              <p className="text-[10px] text-foreground/60 leading-relaxed">{insight.description}</p>
                              {insight.action && (
                                <motion.button
                                  className="mt-2 px-2.5 py-1 rounded-md text-[10px] font-semibold"
                                  style={{
                                    background: insight.type === 'warning' ? 'rgba(239,68,68,0.1)' : `${insight.color}15`,
                                    color: insight.type === 'warning' ? '#EF4444' : insight.color,
                                  }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  {insight.action}
                                </motion.button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="events"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="space-y-2"
                    >
                      {sortedEvents.slice(0, 5).map((event, idx) => {
                        const EventIcon = eventTypeIcons[event.type] || Calendar;
                        const eventColor = eventTypeColors[event.type];
                        const groupColor = relationshipGroups.find(g => g.id === event.groupId)?.color || '#6B7280';
                        
                        return (
                          <motion.div
                            key={event.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            onClick={() => setLocation(`/person/${event.personId}`)}
                            className="p-3 rounded-xl cursor-pointer transition-all"
                            style={{
                              background: 'rgba(255,255,255,0.8)',
                              border: '1px solid rgba(0,0,0,0.06)',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                            }}
                            whileTap={{ scale: 0.98 }}
                            data-testid={`event-${event.id}`}
                          >
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                style={{ background: `${eventColor}15` }}
                              >
                                <EventIcon className="w-5 h-5" style={{ color: eventColor }} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[12px] font-semibold text-foreground">{event.title}</span>
                                  <span 
                                    className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                                    style={{ background: `${groupColor}15`, color: groupColor }}
                                  >
                                    {event.personName}
                                  </span>
                                </div>
                                {event.note && (
                                  <p className="text-[10px] text-foreground/50 mt-0.5 truncate">{event.note}</p>
                                )}
                              </div>
                              <div className="flex flex-col items-end gap-0.5">
                                <span 
                                  className="text-[13px] font-bold"
                                  style={{ color: getDDayColor(event.daysUntil) }}
                                >
                                  {getDDayText(event.daysUntil)}
                                </span>
                                <span className="text-[9px] text-foreground/40">
                                  {event.date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                </span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-foreground/20 shrink-0" />
                            </div>
                          </motion.div>
                        );
                      })}
                      
                      {sortedEvents.length > 5 && (
                        <motion.button
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="w-full py-2 text-[11px] font-medium text-violet-600 text-center rounded-lg"
                          style={{ background: 'rgba(139,92,246,0.08)' }}
                          whileTap={{ scale: 0.98 }}
                        >
                          더 보기 (+{sortedEvents.length - 5})
                        </motion.button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="px-4 py-4">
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
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[75%] px-3 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-muted text-foreground rounded-bl-md'
                  }`}
                >
                  {message.content.split('\n').map((line, i) => (
                    <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
                {message.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-foreground/70" />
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
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="bg-muted px-3 py-2.5 rounded-2xl rounded-bl-md">
                <div className="flex gap-1">
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                    className="w-1.5 h-1.5 bg-foreground/50 rounded-full"
                  />
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                    className="w-1.5 h-1.5 bg-foreground/50 rounded-full"
                  />
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                    className="w-1.5 h-1.5 bg-foreground/50 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="px-4 pb-2 shrink-0">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {['전체 관계 현황', '시간 우선순위', '가족 관계', '직장 관계'].map((prompt, index) => (
            <button
              key={index}
              onClick={() => handleQuickPrompt(prompt)}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium text-foreground/70 whitespace-nowrap"
              style={{ background: 'rgba(139,92,246,0.08)' }}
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
            <AtSign className="w-4 h-4 text-foreground/50" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="전체 관계에 대해 물어보세요..."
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
