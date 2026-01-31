import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, User, Bot, AtSign, Users, UserCircle, Globe, ChevronUp, Hash, Heart, Briefcase, HeartHandshake, GraduationCap, History, X, Star, Clock, ChevronRight } from 'lucide-react';
import { demoChat, mentionOptions, ChatMessage } from '@/lib/data';
import { sendMessageToCoach } from '@/lib/coachApi';
import { useChatSessions, useCreateChatSession, useUpdateChatSession, useCreateChatMessage, ChatSession as DBChatSession } from '@/hooks/useRelationships';
import { queryClient } from '@/lib/queryClient';

interface LocalChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface LocalChatSession {
  id: string;
  date: Date;
  preview: string;
  relatedPerson?: string;
  relatedGroup?: string;
  messages: LocalChatMessage[];
  starred?: boolean;
}

const groupTags = [
  { id: 'family', name: '가족', icon: Heart, color: '#8B5CF6' },
  { id: 'work', name: '직장', icon: Briefcase, color: '#3B82F6' },
  { id: 'lover', name: '연인', icon: HeartHandshake, color: '#EC4899' },
  { id: 'friend', name: '친구', icon: Users, color: '#22C55E' },
  { id: 'mentor', name: '멘토', icon: GraduationCap, color: '#F59E0B' },
];

export default function Coach() {
  const [messages, setMessages] = useState<LocalChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [showGroups, setShowGroups] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'starred'>('all');
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: apiSessions } = useChatSessions();
  const createSession = useCreateChatSession();
  const updateSession = useUpdateChatSession();
  const createMessage = useCreateChatMessage();

  const chatHistory: LocalChatSession[] = (apiSessions || []).map(s => ({
    id: s.id,
    date: s.createdAt ? new Date(s.createdAt) : new Date(),
    preview: s.preview || '새 대화',
    starred: s.starred || false,
    messages: [],
  }));

  const toggleStar = async (sessionId: string) => {
    const session = apiSessions?.find(s => s.id === sessionId);
    if (session) {
      await updateSession.mutateAsync({ id: sessionId, data: { starred: !session.starred } });
    }
  };

  const loadSession = async (session: LocalChatSession) => {
    try {
      const res = await fetch(`/api/chat-sessions/${session.id}`);
      if (res.ok) {
        const data = await res.json();
        const loadedMessages: LocalChatMessage[] = data.messages.map((m: any) => ({
          id: m.id,
          role: m.role,
          content: m.content,
        }));
        setMessages(loadedMessages);
        setCurrentSessionId(session.id);
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    }
    setShowHistory(false);
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return '오늘';
    if (diffDays === 1) return '어제';
    if (diffDays < 7) return `${diffDays}일 전`;
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const getGroupColor = (groupName?: string) => {
    const group = groupTags.find(g => g.name === groupName);
    return group?.color || '#6B7280';
  };

  const filteredHistory = historyFilter === 'starred' 
    ? chatHistory.filter(s => s.starred) 
    : chatHistory;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: LocalChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input,
    };

    const currentInput = input;
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    setShowGuide(false);

    try {
      let sessionId: string | null = currentSessionId;
      
      if (!sessionId) {
        const preview = currentInput.slice(0, 50) + (currentInput.length > 50 ? '...' : '');
        const newSession = await createSession.mutateAsync({ preview });
        if (!newSession?.id) {
          throw new Error('Failed to create chat session');
        }
        sessionId = newSession.id;
        setCurrentSessionId(sessionId);
      }
      
      if (!sessionId) {
        throw new Error('Session ID is required');
      }
      
      await createMessage.mutateAsync({
        sessionId,
        role: 'user',
        content: currentInput,
      });

      const response = await sendMessageToCoach(currentInput, messages.map(m => ({ 
        id: m.id, 
        role: m.role, 
        content: m.content 
      })));
      
      const aiResponse: LocalChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response,
      };
      setMessages(prev => [...prev, aiResponse]);
      
      await createMessage.mutateAsync({
        sessionId,
        role: 'assistant',
        content: response,
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
    } catch (error) {
      const errorMessage: LocalChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: '죄송해요, 잠시 문제가 생겼어요. 다시 시도해주세요.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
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
            <h1 className="text-[13px] font-bold text-foreground">ONGI AI 코치</h1>
            <p className="text-[10px] text-foreground/50">관계 고민 상담</p>
          </div>
          <div className="flex items-center gap-1.5">
            <motion.button
              onClick={() => setShowHistory(true)}
              className="px-2 py-1.5 rounded-lg flex items-center justify-center"
              style={{ 
                background: 'rgba(139,92,246,0.1)',
              }}
              whileTap={{ scale: 0.95 }}
              data-testid="history-button"
            >
              <History className="w-3.5 h-3.5 text-violet-500" />
            </motion.button>
            <motion.button
              onClick={() => setShowGuide(!showGuide)}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-semibold"
              style={{ 
                background: 'rgba(139,92,246,0.1)',
                color: '#7C3AED',
              }}
              whileTap={{ scale: 0.95 }}
            >
              사용법
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex flex-col"
            style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)' }}
            onClick={() => setShowHistory(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="mt-auto rounded-t-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 100%)',
                maxHeight: '75%',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-black/5">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: 'rgba(139,92,246,0.12)' }}
                  >
                    <History className="w-4 h-4 text-violet-500" />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-bold text-foreground">대화 히스토리</h2>
                    <p className="text-[10px] text-foreground/50">관계별로 정리된 과거 대화</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => setShowHistory(false)}
                  className="p-2 rounded-full"
                  style={{ background: 'rgba(0,0,0,0.05)' }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="w-4 h-4 text-foreground/50" />
                </motion.button>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2 px-5 py-3">
                <motion.button
                  onClick={() => setHistoryFilter('all')}
                  className="px-3 py-1.5 rounded-full text-[11px] font-semibold"
                  style={{
                    background: historyFilter === 'all' ? 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)' : 'rgba(0,0,0,0.05)',
                    color: historyFilter === 'all' ? 'white' : 'rgba(0,0,0,0.5)',
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  전체 ({chatHistory.length})
                </motion.button>
                <motion.button
                  onClick={() => setHistoryFilter('starred')}
                  className="px-3 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1"
                  style={{
                    background: historyFilter === 'starred' ? 'linear-gradient(135deg, #F59E0B 0%, #EAB308 100%)' : 'rgba(0,0,0,0.05)',
                    color: historyFilter === 'starred' ? 'white' : 'rgba(0,0,0,0.5)',
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Star className="w-3 h-3" />
                  저장됨 ({chatHistory.filter(s => s.starred).length})
                </motion.button>
              </div>

              {/* History List */}
              <div className="overflow-y-auto px-5 pb-8" style={{ maxHeight: 'calc(75vh - 140px)' }}>
                <div className="space-y-2">
                  {filteredHistory.length === 0 ? (
                    <div className="text-center py-8">
                      <Star className="w-8 h-8 text-foreground/20 mx-auto mb-2" />
                      <p className="text-[12px] text-foreground/40">저장된 대화가 없어요</p>
                    </div>
                  ) : (
                    filteredHistory.map((session, idx) => (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="p-3 rounded-xl cursor-pointer"
                        style={{
                          background: 'rgba(255,255,255,0.8)',
                          border: '1px solid rgba(0,0,0,0.05)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        }}
                        onClick={() => loadSession(session)}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-start gap-3">
                          <div 
                            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: `${getGroupColor(session.relatedGroup)}15` }}
                          >
                            {session.relatedPerson ? (
                              <UserCircle className="w-4 h-4" style={{ color: getGroupColor(session.relatedGroup) }} />
                            ) : (
                              <Hash className="w-4 h-4" style={{ color: getGroupColor(session.relatedGroup) }} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[12px] font-semibold text-foreground truncate">
                                {session.preview}
                              </span>
                              {session.starred && (
                                <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {session.relatedPerson && (
                                <span 
                                  className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                                  style={{ 
                                    background: `${getGroupColor(session.relatedGroup)}15`,
                                    color: getGroupColor(session.relatedGroup),
                                  }}
                                >
                                  @{session.relatedPerson}
                                </span>
                              )}
                              {session.relatedGroup && (
                                <span 
                                  className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                                  style={{ 
                                    background: `${getGroupColor(session.relatedGroup)}15`,
                                    color: getGroupColor(session.relatedGroup),
                                  }}
                                >
                                  #{session.relatedGroup}
                                </span>
                              )}
                              <span className="text-[9px] text-foreground/40 flex items-center gap-0.5">
                                <Clock className="w-2.5 h-2.5" />
                                {formatDate(session.date)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <motion.button
                              onClick={(e) => { e.stopPropagation(); toggleStar(session.id); }}
                              className="p-1.5 rounded-lg"
                              style={{ background: session.starred ? 'rgba(245,158,11,0.1)' : 'transparent' }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Star 
                                className="w-3.5 h-3.5" 
                                style={{ 
                                  color: session.starred ? '#F59E0B' : 'rgba(0,0,0,0.2)',
                                  fill: session.starred ? '#F59E0B' : 'transparent',
                                }} 
                              />
                            </motion.button>
                            <ChevronRight className="w-4 h-4 text-foreground/30" />
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        <AnimatePresence>
          {showGuide && (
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
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8 mt-20"
            >
              <div 
                className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(236,72,153,0.1) 100%)',
                }}
              >
                <Sparkles className="w-7 h-7 text-violet-400" />
              </div>
              <h3 className="text-[13px] font-semibold text-foreground/70 mb-1">
                ONGI AI 코치와 대화를 시작하세요
              </h3>
              <p className="text-[11px] text-foreground/40 leading-relaxed px-4">
                관계 고민이나 조언이 필요할 때<br />
                언제든 물어보세요
              </p>
            </motion.div>
          )}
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
                    background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
                    color: '#FFFFFF',
                    borderRadius: '14px 14px 4px 14px',
                    boxShadow: '0 2px 12px rgba(124,58,237,0.35)',
                    border: '1px solid rgba(124,58,237,0.5)',
                  } : {
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(0,0,0,0.08)',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                    borderRadius: '14px 14px 14px 4px',
                    color: '#1a1a1a',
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
            onFocus={() => inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            placeholder="#그룹 @이름으로 질문하세요"
            className="flex-1 bg-transparent text-[12px] text-foreground placeholder:text-foreground/35 focus:outline-none"
            data-testid="coach-input"
            autoFocus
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
