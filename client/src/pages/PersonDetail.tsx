import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, Phone, MessageCircle, Calendar, Gift, Heart, 
  Sparkles, Target, Lightbulb, Clock, Edit2, MoreHorizontal, 
  Bell, Send, Bot, Check, ArrowRight, Brain, User, Cpu,
  X, Cake, PartyPopper, Users, Repeat, History, Star, ChevronRight
} from 'lucide-react';
import { relationshipGroups as staticRelationshipGroups, relationshipGoalLabels, RelationshipGroup } from '@/lib/data';
import type { Person, RelationshipGoal, PersonMBTI, ChatMessage } from '@/lib/data';
import { useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { sendPersonCoachMessage, type PersonCoachData } from '@/lib/personCoachApi';
import { useEvents, useChatSessions, useCreateChatSession, useCreateChatMessage, useUpdateChatSession } from '@/hooks/useRelationships';

interface PersonChatSession {
  id: string;
  date: Date;
  preview: string;
  query: string;
  response: string;
  starred?: boolean;
}

// Person-specific chat history demo data
const getPersonHistory = (personId: string, personName: string): PersonChatSession[] => {
  const histories: Record<string, PersonChatSession[]> = {
    'mom': [
      { id: 'ph1', date: new Date('2026-01-30'), preview: '연락 빈도 개선 방법', query: '요즘 연락을 자주 못드렸는데 어떻게 하면 좋을까요?', response: '주 1회 이상 통화하면 관계 만족도가 35% 높아져요. 바쁘더라도 짧게라도 안부를 전해보세요.', starred: true },
      { id: 'ph2', date: new Date('2026-01-25'), preview: '생신 선물 추천', query: '다가오는 엄마 생신에 어떤 선물이 좋을까요?', response: '건강 관련 선물이나 함께하는 시간이 가장 좋아요. 스파 이용권이나 건강식품, 또는 함께 외식하는 것을 추천드려요.' },
      { id: 'ph3', date: new Date('2026-01-20'), preview: '어머니날 계획', query: '어머니날 특별한 계획을 세우고 싶어요', response: '직접 요리해드리거나 사진첩을 만들어 드리는 것은 어떨까요? 물질적인 것보다 정성이 담긴 선물이 더 감동적이에요.' },
    ],
    'dad': [
      { id: 'ph1', date: new Date('2026-01-29'), preview: '대화 주제 추천', query: '아버지와 대화할 주제가 부족해요', response: '같은 남성으로서 인생 경험을 공유하면 더 깊은 유대감이 형성됩니다. 함께 등산이나 술 한 잔을 제안해보세요.', starred: true },
      { id: 'ph2', date: new Date('2026-01-22'), preview: '아버지와 여행 계획', query: '아버지와 단둘이 여행을 가고 싶은데 어디가 좋을까요?', response: '온천 여행이나 등산 여행을 추천드려요. 함께 활동하면서 자연스럽게 대화할 수 있는 환경이 좋아요.' },
    ],
    'gf': [
      { id: 'ph1', date: new Date('2026-01-31'), preview: '갈등 해결 방법', query: '요즘 자주 다투게 되는데 어떻게 하면 좋을까요?', response: '지금 솔직한 대화가 필요한 시점이에요. 변명보다 진심 어린 사과로 시작해보세요.', starred: true },
      { id: 'ph2', date: new Date('2026-01-28'), preview: '데이트 코스 추천', query: '특별한 데이트 코스 추천해주세요', response: '익숙한 장소보다 새로운 경험을 함께하는 것이 좋아요. 원데이 클래스나 전시회 관람은 어떨까요?' },
      { id: 'ph3', date: new Date('2026-01-23'), preview: '100일 기념 아이디어', query: '100일 기념일에 뭘 하면 좋을까요?', response: '첫 만남의 장소를 다시 방문하거나, 함께한 사진으로 포토북을 만들어보세요. 추억을 되새기는 시간이 될 거예요.' },
    ],
    'wife': [
      { id: 'ph1', date: new Date('2026-01-30'), preview: '대화 시간 늘리기', query: '요즘 대화가 줄었는데 어떻게 하면 좋을까요?', response: '주 1회 30분 이상 깊은 대화를 나누는 부부의 만족도가 40% 더 높아요.', starred: true },
      { id: 'ph2', date: new Date('2026-01-27'), preview: '결혼기념일 계획', query: '결혼기념일에 특별한 걸 하고 싶어요', response: '함께 버킷리스트를 작성하거나 결혼식 때 갔던 장소를 다시 방문해보세요. 추억을 나누는 시간이 가장 소중해요.' },
    ],
    'son': [
      { id: 'ph1', date: new Date('2026-01-29'), preview: '소통 방법 개선', query: '요즘 아이와 소통이 잘 안돼요', response: '이 시기에는 설교보다 경청이 중요해요. 아이의 관심사에 진심으로 관심을 보여주세요.', starred: true },
      { id: 'ph2', date: new Date('2026-01-24'), preview: '진로 상담 조언', query: '아이 진로에 대해 어떻게 조언해야 할까요?', response: '아이의 흥미와 강점을 먼저 파악해보세요. 결정을 대신 내려주기보다 선택지를 함께 탐색하는 것이 좋아요.' },
    ],
  };
  return histories[personId] || [
    { id: 'ph1', date: new Date('2026-01-30'), preview: '관계 개선 조언', query: `${personName}님과의 관계를 어떻게 개선할 수 있을까요?`, response: '이 관계에서 가장 중요한 건 진심을 담아 소통하는 거예요. 작은 관심부터 시작해보세요.' },
  ];
};

const eventTypeConfig = {
  birthday: { label: '생일', icon: Cake, color: '#EC4899' },
  anniversary: { label: '기념일', icon: Heart, color: '#EF4444' },
  meeting: { label: '약속', icon: Users, color: '#3B82F6' },
  reminder: { label: '알림', icon: Bell, color: '#F59E0B' },
  custom: { label: '기타', icon: PartyPopper, color: '#8B5CF6' },
};

const mbtiDescriptions: Record<string, { label: string; color: string }> = {
  'INTJ': { label: '전략가', color: '#8B5CF6' },
  'INTP': { label: '논리술사', color: '#6366F1' },
  'ENTJ': { label: '통솔자', color: '#7C3AED' },
  'ENTP': { label: '변론가', color: '#8B5CF6' },
  'INFJ': { label: '옹호자', color: '#10B981' },
  'INFP': { label: '중재자', color: '#14B8A6' },
  'ENFJ': { label: '선도자', color: '#059669' },
  'ENFP': { label: '활동가', color: '#10B981' },
  'ISTJ': { label: '현실주의자', color: '#3B82F6' },
  'ISFJ': { label: '수호자', color: '#0EA5E9' },
  'ESTJ': { label: '경영자', color: '#2563EB' },
  'ESFJ': { label: '집정관', color: '#3B82F6' },
  'ISTP': { label: '장인', color: '#F59E0B' },
  'ISFP': { label: '모험가', color: '#F97316' },
  'ESTP': { label: '사업가', color: '#EAB308' },
  'ESFP': { label: '연예인', color: '#F59E0B' },
};

interface PersonDetailProps {
  personId: string;
  onBack: () => void;
  groups?: RelationshipGroup[];
  onNavigateToAddEvent?: (personId: string) => void;
}

const tabs = [
  { id: 'overview', label: '개요' },
  { id: 'history', label: '히스토리' },
  { id: 'insights', label: '인사이트' },
];

const contactHistory = [
  { id: 1, type: 'call', date: '1월 22일', duration: '15분', note: '안부 전화' },
  { id: 2, type: 'message', date: '1월 15일', note: '생신 축하 메시지' },
  { id: 3, type: 'visit', date: '1월 1일', note: '설날 방문' },
  { id: 4, type: 'call', date: '12월 25일', duration: '10분', note: '크리스마스 인사' },
];

export default function PersonDetail({ personId, onBack, groups: apiGroups, onNavigateToAddEvent }: PersonDetailProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedGoal, setSelectedGoal] = useState<RelationshipGoal | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Active conversation state
  const [showChatPanel, setShowChatPanel] = useState(false);
  const [currentConversation, setCurrentConversation] = useState<{query: string; response: string | null}[]>([]);
  
  // AI Chat History state
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [chatHistoryFilter, setChatHistoryFilter] = useState<'all' | 'starred'>('all');
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  
  // Event creation modal state
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm] = useState({
    type: 'meeting' as string,
    title: '',
    date: '',
    note: '',
    isRecurring: false,
  });

  const relationshipGroups = (apiGroups && apiGroups.length > 0) ? apiGroups : staticRelationshipGroups;
  
  // DB hooks for chat persistence
  const { data: apiChatSessions } = useChatSessions();
  const createSession = useCreateChatSession();
  const createMessage = useCreateChatMessage();
  const updateSession = useUpdateChatSession();
  
  // Events from DB (auto-updates when cache is invalidated)
  const { data: apiEvents } = useEvents();
  
  // Filter chat sessions for this person
  const personChatHistory: PersonChatSession[] = (apiChatSessions || [])
    .filter(s => s.personId === personId)
    .map(s => ({
      id: s.id,
      date: s.createdAt ? new Date(s.createdAt) : new Date(),
      preview: s.preview || '새 대화',
      query: s.preview || '',
      response: '',
      starred: s.starred || false,
    }));
  
  // Filter events for this person - auto-updates when cache is invalidated
  const personEvents = (apiEvents || []).filter(e => e.personId === personId);
  
  // Create event mutation with proper cache invalidation
  const createEventMutation = useMutation({
    mutationFn: async (eventData: { type: string; personId: string; title: string; date: string; note: string; isRecurring: boolean }) => {
      return apiRequest('POST', '/api/events', eventData);
    },
    onSuccess: () => {
      // Invalidate events cache to auto-refresh UI
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setShowEventModal(false);
      setEventForm({ type: 'meeting', title: '', date: '', note: '', isRecurring: false });
    },
  });
  
  // Load most recent session on mount if one exists for this person
  useEffect(() => {
    const loadExistingSession = async () => {
      const existingSessions = (apiChatSessions || []).filter(s => s.personId === personId);
      if (existingSessions.length > 0 && !currentSessionId) {
        const latestSession = existingSessions[0];
        try {
          const res = await fetch(`/api/chat-sessions/${latestSession.id}`);
          if (res.ok) {
            const data = await res.json();
            const messages = data.messages || [];
            
            if (messages.length > 0) {
              const pairedConversation: {query: string; response: string | null}[] = [];
              for (let i = 0; i < messages.length; i++) {
                const msg = messages[i];
                if (msg.role === 'user') {
                  const nextMsg = messages[i + 1];
                  pairedConversation.push({
                    query: msg.content,
                    response: nextMsg?.role === 'assistant' ? nextMsg.content : null,
                  });
                  if (nextMsg?.role === 'assistant') i++;
                }
              }
              
              if (pairedConversation.length > 0) {
                setCurrentConversation(pairedConversation);
                setCurrentSessionId(latestSession.id);
              }
            }
          }
        } catch (error) {
          console.error('Failed to load existing session:', error);
        }
      }
    };
    
    if (apiChatSessions && apiChatSessions.length > 0) {
      loadExistingSession();
    }
  }, [apiChatSessions, personId, currentSessionId]);

  const handleAskAI = async () => {
    if (!chatInput.trim()) return;
    const userQuery = chatInput.trim();
    
    // Open chat panel and add user message
    setShowChatPanel(true);
    setCurrentConversation(prev => [...prev, { query: userQuery, response: null }]);
    setIsTyping(true);
    setChatInput('');
    
    try {
      // Create or use existing session for this person
      let sessionId: string | null = currentSessionId;
      
      if (!sessionId) {
        const preview = userQuery.slice(0, 40) + (userQuery.length > 40 ? '...' : '');
        const newSession = await createSession.mutateAsync({ personId, preview });
        if (!newSession?.id) {
          throw new Error('Failed to create chat session');
        }
        sessionId = newSession.id;
        setCurrentSessionId(sessionId);
      }
      
      // Save user message to DB
      await createMessage.mutateAsync({
        sessionId,
        role: 'user',
        content: userQuery,
      });
      
      // Build person data for API
      const personCoachData: PersonCoachData = {
        name: person.name,
        role: person.role,
        satisfaction: person.satisfaction,
        lastContact: person.lastContact,
        goal: person.goal,
        age: person.age,
        mbti: person.mbti,
        groupName: data?.category,
        subCategoryName: subCategory,
        insight: person.insight,
      };
      
      // Get conversation history for context
      const conversationHistory = currentConversation
        .filter(msg => msg.response)
        .map(msg => ({ query: msg.query, response: msg.response! }));
      
      // Call the personalized AI coach API
      const response = await sendPersonCoachMessage(
        userQuery,
        personCoachData,
        conversationHistory
      );
      
      // Update the last message with response
      setCurrentConversation(prev => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1] = { ...updated[updated.length - 1], response };
        }
        return updated;
      });
      
      // Save assistant response to DB
      await createMessage.mutateAsync({
        sessionId,
        role: 'assistant',
        content: response,
      });
      
      // Invalidate chat sessions cache
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
    } catch (error) {
      console.error('AI Coach error:', error);
      // Fallback response
      const fallbackResponse = `죄송합니다, 일시적인 오류가 발생했어요. 잠시 후 다시 시도해주세요.`;
      setCurrentConversation(prev => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1] = { ...updated[updated.length - 1], response: fallbackResponse };
        }
        return updated;
      });
    } finally {
      setIsTyping(false);
    }
  };
  
  const closeChatPanel = () => {
    setShowChatPanel(false);
    setCurrentConversation([]);
  };

  // Helper to find insight from static demo data by name (since API IDs differ from demo IDs)
  const findStaticInsightByName = (name: string) => {
    for (const group of staticRelationshipGroups) {
      for (const subCat of group.subCategories) {
        const person = subCat.members.find(m => m.name === name);
        if (person?.insight) return person.insight;
      }
      const person = group.members.find(m => m.name === name);
      if (person?.insight) return person.insight;
    }
    return null;
  };

  const findPerson = (): { person: Person; color: string; category: string; subCategory: string } | null => {
    for (const group of relationshipGroups) {
      for (const subCat of group.subCategories) {
        const person = subCat.members.find(m => m.id === personId);
        if (person) {
          // Merge insight from static data if not present in API data (match by name)
          const mergedPerson = person.insight ? person : { ...person, insight: findStaticInsightByName(person.name) };
          return { person: mergedPerson, color: group.color, category: group.name, subCategory: subCat.name };
        }
      }
      const person = group.members.find(m => m.id === personId);
      if (person) {
        const mergedPerson = person.insight ? person : { ...person, insight: findStaticInsightByName(person.name) };
        return { person: mergedPerson, color: group.color, category: group.name, subCategory: group.name };
      }
    }
    return null;
  };

  const data = findPerson();
  
  if (!data) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-foreground/50">사람을 찾을 수 없어요</p>
      </div>
    );
  }

  const { person, color, subCategory } = data;
  const currentGoal = selectedGoal || person.goal || 'casual';
  const goalInfo = relationshipGoalLabels[currentGoal];

  // Use demo history as fallback when API history is empty
  const displayChatHistory = personChatHistory.length > 0 
    ? personChatHistory 
    : getPersonHistory(personId, person.name);

  // History helper functions
  const formatHistoryDate = (date: Date) => {
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return '오늘';
    if (diffDays === 1) return '어제';
    if (diffDays < 7) return `${diffDays}일 전`;
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const toggleHistoryStar = async (sessionId: string) => {
    const session = apiChatSessions?.find(s => s.id === sessionId);
    if (session) {
      try {
        await updateSession.mutateAsync({ id: sessionId, data: { starred: !session.starred } });
      } catch (error) {
        console.error('Failed to toggle star:', error);
      }
    }
  };

  const loadHistorySession = async (session: PersonChatSession) => {
    try {
      const res = await fetch(`/api/chat-sessions/${session.id}`);
      if (res.ok) {
        const data = await res.json();
        const messages = data.messages || [];
        
        // Pair user messages with their assistant responses
        const pairedConversation: {query: string; response: string | null}[] = [];
        for (let i = 0; i < messages.length; i++) {
          const msg = messages[i];
          if (msg.role === 'user') {
            const nextMsg = messages[i + 1];
            pairedConversation.push({
              query: msg.content,
              response: nextMsg?.role === 'assistant' ? nextMsg.content : null,
            });
            if (nextMsg?.role === 'assistant') i++;
          }
        }
        
        if (pairedConversation.length > 0) {
          setCurrentConversation(pairedConversation);
          setCurrentSessionId(session.id);
          setShowChatPanel(true);
        }
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    }
    setShowChatHistory(false);
  };

  const filteredChatHistory = chatHistoryFilter === 'starred' 
    ? displayChatHistory.filter(s => s.starred) 
    : displayChatHistory;

  const getContactStatus = () => {
    const days = person.lastContact || 0;
    const targetDays = goalInfo.contactDays;
    if (days <= targetDays) {
      return { status: 'good', label: '목표 달성', percent: 100 };
    } else {
      const percent = Math.max(0, 100 - ((days - targetDays) / targetDays * 50));
      return { status: 'warning', label: '연락 필요', percent: Math.round(percent) };
    }
  };

  const contactStatus = getContactStatus();

  return (
    <div className="h-full flex flex-col overflow-hidden bg-gradient-to-b from-background to-background/95 relative">
      <div className="flex-1 overflow-y-auto">
        <div 
          className="relative overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${color}15 0%, ${color}05 50%, transparent 100%)`,
          }}
        >
          <div 
            className="absolute inset-0 opacity-30"
            style={{
              background: `radial-gradient(circle at 70% 20%, ${color}30 0%, transparent 50%)`,
            }}
          />

          <div className="relative px-5 pt-2 pb-4">
            <div className="flex items-center justify-between mb-3">
              <motion.button
                onClick={onBack}
                className="w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-xl"
                style={{ background: 'rgba(255,255,255,0.7)' }}
                whileTap={{ scale: 0.92 }}
                data-testid="back-button"
              >
                <ChevronLeft className="w-5 h-5 text-foreground/80" />
              </motion.button>
              <div className="flex items-center gap-1.5">
                <motion.button
                  className="w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-xl"
                  style={{ background: 'rgba(255,255,255,0.7)' }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Bell className="w-4 h-4 text-foreground/60" />
                </motion.button>
                <motion.button
                  className="w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-xl"
                  style={{ background: 'rgba(255,255,255,0.7)' }}
                  whileTap={{ scale: 0.92 }}
                >
                  <MoreHorizontal className="w-4 h-4 text-foreground/60" />
                </motion.button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative"
              >
                {person.image ? (
                  <img 
                    src={person.image} 
                    alt={person.name}
                    className="w-14 h-14 rounded-2xl object-cover"
                    style={{ 
                      border: `2px solid white`,
                      boxShadow: `0 4px 12px ${color}25`,
                    }}
                  />
                ) : (
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)',
                      boxShadow: '0 4px 12px rgba(139,92,246,0.25)',
                    }}
                  >
                    {person.name.charAt(0)}
                  </div>
                )}
                <div 
                  className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-md flex items-center justify-center"
                  style={{ 
                    background: contactStatus.status === 'good' ? '#22C55E' : '#F59E0B',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                  }}
                >
                  {contactStatus.status === 'good' ? (
                    <Check className="w-3 h-3 text-white" />
                  ) : (
                    <Clock className="w-3 h-3 text-white" />
                  )}
                </div>
              </motion.div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-bold text-foreground tracking-tight">{person.name}</h1>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md text-foreground/50 shrink-0" style={{ background: `${color}10` }}>{subCategory}</span>
                  </div>
                  {person.mbti?.aiAnalyzed && (
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-foreground tracking-tight">{person.mbti.aiAnalyzed}</span>
                      {person.mbti.aiConfidence && (
                        <span className="text-[10px] text-foreground/40">{person.mbti.aiConfidence}%</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <div 
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md"
                    style={{ background: `${color}12` }}
                  >
                    <Heart className="w-3 h-3" style={{ color }} />
                    <span className="text-[11px] font-semibold" style={{ color }}>{person.satisfaction || 75}%</span>
                  </div>
                  <span className="text-[11px] text-foreground/40">
                    {person.lastContact === 0 ? '오늘 연락' : `${person.lastContact}일 전`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              {[
                { icon: Phone, label: '전화', bg: '#22C55E', action: 'call' },
                { icon: MessageCircle, label: '메시지', bg: '#3B82F6', action: 'message' },
                { icon: Calendar, label: '일정', bg: '#F59E0B', action: 'schedule' },
                { icon: Gift, label: '선물', bg: '#EC4899', action: 'gift' },
              ].map((item) => (
                <motion.button
                  key={item.label}
                  className="flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 backdrop-blur-xl"
                  style={{ 
                    background: 'rgba(255,255,255,0.85)',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                  }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    if (item.action === 'schedule') {
                      const personData = findPerson();
                      setEventForm({
                        type: 'meeting',
                        title: personData ? `${personData.person.name} 약속` : '',
                        date: '',
                        note: '',
                        isRecurring: false,
                      });
                      setShowEventModal(true);
                    }
                  }}
                  data-testid={`action-${item.label}`}
                >
                  <item.icon className="w-4 h-4" style={{ color: item.bg }} />
                  <span className="text-[11px] font-medium text-foreground/70">{item.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky top-0 z-10 px-5 pt-3 pb-2 bg-gradient-to-b from-background via-background to-transparent">
          <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.04)' }}>
            {tabs.map(tab => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1 py-1.5 rounded-md text-[11px] font-semibold transition-all"
                style={{
                  background: activeTab === tab.id ? 'white' : 'transparent',
                  color: activeTab === tab.id ? color : 'rgba(0,0,0,0.4)',
                  boxShadow: activeTab === tab.id ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                }}
                whileTap={{ scale: 0.98 }}
                data-testid={`tab-${tab.id}`}
              >
                {tab.label}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="px-5 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div 
                className="p-3 rounded-xl"
                style={{ 
                  background: 'rgba(255,255,255,0.8)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  border: '1px solid rgba(0,0,0,0.04)',
                }}
              >
                <div className="flex items-center gap-4">
                  {/* 원형 프로그레스 */}
                  <div className="relative w-14 h-14 shrink-0">
                    <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                      <circle
                        cx="28" cy="28" r="22"
                        fill="none"
                        stroke={`${color}15`}
                        strokeWidth="5"
                      />
                      <motion.circle
                        cx="28" cy="28" r="22"
                        fill="none"
                        stroke={color}
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={`${contactStatus.percent * 1.38} 138`}
                        initial={{ strokeDasharray: "0 138" }}
                        animate={{ strokeDasharray: `${contactStatus.percent * 1.38} 138` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold" style={{ color }}>{contactStatus.percent}%</span>
                    </div>
                  </div>
                  
                  {/* 텍스트 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-semibold text-foreground/50">관계 목표 현황</span>
                      <span 
                        className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                        style={{ 
                          background: contactStatus.status === 'good' ? 'rgba(34,197,94,0.12)' : 'rgba(245,158,11,0.12)',
                          color: contactStatus.status === 'good' ? '#22C55E' : '#F59E0B',
                        }}
                      >
                        {contactStatus.label}
                      </span>
                    </div>
                    <p className="text-[10px] text-foreground/40 mb-1.5">{goalInfo.description}</p>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: `${color}12` }}>
                      <motion.div 
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${contactStatus.percent}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div 
                className="p-3 rounded-xl"
                style={{ 
                  background: 'rgba(255,255,255,0.8)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  border: '1px solid rgba(0,0,0,0.04)',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-foreground/50">원하는 관계 수준</span>
                  <Edit2 className="w-3 h-3 text-foreground/25" />
                </div>
                <div className="flex justify-between items-center px-1">
                  {(Object.keys(relationshipGoalLabels) as RelationshipGoal[]).map((goalKey) => {
                    const goal = relationshipGoalLabels[goalKey];
                    const isSelected = currentGoal === goalKey;
                    return (
                      <motion.button
                        key={goalKey}
                        onClick={() => setSelectedGoal(goalKey)}
                        className="flex flex-col items-center gap-1.5"
                        whileTap={{ scale: 0.92 }}
                        data-testid={`goal-${goalKey}`}
                      >
                        <motion.div
                          className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md"
                          style={{
                            background: isSelected 
                              ? 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)'
                              : 'linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.8) 100%)',
                            boxShadow: isSelected 
                              ? '0 4px 15px rgba(139,92,246,0.4), inset 0 1px 0 rgba(255,255,255,0.3)'
                              : '0 2px 8px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)',
                            border: isSelected 
                              ? '1.5px solid rgba(255,255,255,0.3)'
                              : '1px solid rgba(0,0,0,0.06)',
                          }}
                          animate={{ 
                            scale: isSelected ? 1.05 : 1,
                          }}
                          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        >
                          <span 
                            className="text-[11px] font-bold"
                            style={{ color: isSelected ? '#fff' : 'rgba(0,0,0,0.5)' }}
                          >
                            {goal.label.split(' ')[0]}
                          </span>
                        </motion.div>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ background: '#8B5CF6' }}
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {person.mbti && (
                <div 
                  className="p-3 rounded-xl"
                  style={{ 
                    background: 'rgba(255,255,255,0.8)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    border: '1px solid rgba(0,0,0,0.04)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <Brain className="w-3.5 h-3.5" style={{ color }} />
                      <span className="text-[11px] font-semibold text-foreground/50">MBTI 성격 유형</span>
                    </div>
                    <Edit2 className="w-3 h-3 text-foreground/25" />
                  </div>
                  
                  <div className="space-y-2">
                    {person.mbti.userInput && (
                      <div className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)' }}>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${color}15` }}>
                            <User className="w-3 h-3" style={{ color }} />
                          </div>
                          <span className="text-[10px] text-foreground/60">내가 입력</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold" style={{ color: mbtiDescriptions[person.mbti.userInput]?.color || color }}>
                            {person.mbti.userInput}
                          </span>
                          <span className="text-[9px] text-foreground/40">{mbtiDescriptions[person.mbti.userInput]?.label}</span>
                        </div>
                      </div>
                    )}

                    {person.mbti.claimed && (
                      <div className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)' }}>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: 'rgba(236,72,153,0.1)' }}>
                            <MessageCircle className="w-3 h-3 text-pink-500" />
                          </div>
                          <span className="text-[10px] text-foreground/60">{person.name}님 주장</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold" style={{ color: mbtiDescriptions[person.mbti.claimed]?.color || '#EC4899' }}>
                            {person.mbti.claimed}
                          </span>
                          <span className="text-[9px] text-foreground/40">{mbtiDescriptions[person.mbti.claimed]?.label}</span>
                        </div>
                      </div>
                    )}

                    {person.mbti.aiAnalyzed && (
                      <div 
                        className="flex items-center justify-between p-2 rounded-lg"
                        style={{ 
                          background: `linear-gradient(135deg, ${color}08 0%, ${color}04 100%)`,
                          border: `1px solid ${color}12`,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-6 h-6 rounded-md flex items-center justify-center"
                            style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)` }}
                          >
                            <Cpu className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-[10px] text-foreground/60">AI 분석</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold" style={{ color: mbtiDescriptions[person.mbti.aiAnalyzed]?.color || color }}>
                            {person.mbti.aiAnalyzed}
                          </span>
                          {person.mbti.aiConfidence && (
                            <span className="text-[8px] px-1 py-0.5 rounded font-medium" style={{ background: `${color}15`, color }}>
                              {person.mbti.aiConfidence}%
                            </span>
                          )}
                          <span className="text-[9px] text-foreground/40">{mbtiDescriptions[person.mbti.aiAnalyzed]?.label}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {person.mbti.userInput !== person.mbti.claimed && person.mbti.claimed && (
                    <div 
                      className="mt-3 p-2.5 rounded-lg flex items-start gap-2"
                      style={{ background: 'rgba(251,191,36,0.08)' }}
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-[11px] text-amber-700/80 leading-relaxed">
                        본인이 주장하는 MBTI와 다르게 보이시나요? 대화를 통해 AI가 더 정확히 분석해드릴게요.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div 
                className="p-3 rounded-xl"
                style={{ 
                  background: 'rgba(255,255,255,0.8)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  border: '1px solid rgba(0,0,0,0.04)',
                }}
              >
                <span className="text-[11px] font-semibold text-foreground/50 mb-2 block">다가오는 일정</span>
                {personEvents.length > 0 ? (
                  personEvents.slice(0, 3).map((event, idx) => {
                    const eventDate = new Date(event.date);
                    const today = new Date();
                    const dday = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    const dateStr = `${eventDate.getMonth() + 1}월 ${eventDate.getDate()}일`;
                    return (
                      <motion.div 
                        key={event.id || idx}
                        className="flex items-center justify-between py-2"
                        style={{ borderTop: idx > 0 ? '1px solid rgba(0,0,0,0.04)' : 'none' }}
                        whileTap={{ x: 2 }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-medium text-foreground">{event.title}</span>
                          <span className="text-[10px] text-foreground/40">{dateStr}</span>
                        </div>
                        <span 
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                          style={{ background: `${color}10`, color }}
                        >
                          D{dday > 0 ? `-${dday}` : dday === 0 ? '-Day' : `+${Math.abs(dday)}`}
                        </span>
                      </motion.div>
                    );
                  })
                ) : (
                  <span className="text-[10px] text-foreground/40">등록된 일정이 없습니다</span>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-0">
                {contactHistory.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="flex items-stretch"
                  >
                    {/* 왼쪽: 타임라인 */}
                    <div className="flex flex-col items-center w-12 shrink-0">
                      {/* 상단 선 */}
                      <div 
                        className="w-[2px] flex-1"
                        style={{ 
                          background: idx === 0 ? 'transparent' : color,
                          minHeight: '12px',
                        }}
                      />
                      {/* 노드 */}
                      <div 
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                        style={{ 
                          background: color,
                          boxShadow: `0 3px 10px ${color}50`,
                        }}
                      >
                        {item.type === 'call' && <Phone className="w-4 h-4 text-white" />}
                        {item.type === 'message' && <MessageCircle className="w-4 h-4 text-white" />}
                        {item.type === 'visit' && <Heart className="w-4 h-4 text-white" />}
                        {item.type === 'gift' && <Gift className="w-4 h-4 text-white" />}
                      </div>
                      {/* 하단 선 */}
                      <div 
                        className="w-[2px] flex-1"
                        style={{ 
                          background: idx === contactHistory.length - 1 ? 'transparent' : color,
                          minHeight: '12px',
                        }}
                      />
                    </div>
                    
                    {/* 오른쪽: 콘텐츠 카드 */}
                    <div className="flex-1 py-2 pl-2 pr-0">
                      <div 
                        className="p-3.5 rounded-2xl"
                        style={{ 
                          background: idx === 0 
                            ? `linear-gradient(135deg, ${color}12 0%, ${color}06 100%)`
                            : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                          border: idx === 0 ? `1px solid ${color}20` : '1px solid rgba(0,0,0,0.05)',
                          boxShadow: idx === 0 ? `0 2px 12px ${color}15` : '0 1px 4px rgba(0,0,0,0.03)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-semibold text-foreground mb-1">{item.note}</p>
                            <p className="text-[11px] font-medium text-foreground/70">{item.date}</p>
                          </div>
                          {item.duration && (
                            <span 
                              className="text-[10px] px-2 py-1 rounded-lg font-semibold shrink-0"
                              style={{ background: `${color}15`, color }}
                            >
                              {item.duration}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                className="w-full mt-4 py-3.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
                style={{ 
                  background: 'rgba(255,255,255,0.8)',
                  border: `1px dashed ${color}40`,
                  color,
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Clock className="w-4 h-4" />
                연락 기록 추가
              </motion.button>
            </motion.div>
          )}

          {activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {person.insight ? (
                <>
                  <div 
                    className="p-4 rounded-2xl"
                    style={{ 
                      background: `linear-gradient(135deg, ${color}12 0%, ${color}06 100%)`,
                      border: `1px solid ${color}15`,
                    }}
                  >
                    <div className="flex flex-col items-center text-center mb-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center mb-2"
                        style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)` }}
                      >
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-bold text-sm text-foreground">{person.insight.title}</h3>
                      {person.insight.source && (
                        <span className="text-[10px] text-foreground/40">{person.insight.source}</span>
                      )}
                    </div>
                    <p className="text-[13px] text-foreground/70 leading-relaxed text-center">
                      {person.insight.description}
                    </p>
                  </div>

                  {person.insight.activities && (
                    <div 
                      className="p-4 rounded-2xl"
                      style={{ 
                        background: 'rgba(255,255,255,0.8)',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                        border: '1px solid rgba(0,0,0,0.04)',
                      }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Target className="w-4 h-4" style={{ color }} />
                        <h4 className="font-semibold text-sm text-foreground">추천 활동</h4>
                      </div>
                      <div className="space-y-2">
                        {person.insight.activities.map((activity, idx) => (
                          <motion.div 
                            key={idx}
                            className="flex items-center gap-3 p-3 rounded-xl"
                            style={{ background: 'rgba(0,0,0,0.02)' }}
                            whileTap={{ x: 4 }}
                          >
                            <div 
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                              style={{ background: color }}
                            >
                              {idx + 1}
                            </div>
                            <span className="text-[13px] text-foreground/75">{activity}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {person.insight.tips && (
                    <div 
                      className="p-4 rounded-2xl"
                      style={{ 
                        background: 'linear-gradient(135deg, rgba(251,191,36,0.08) 0%, rgba(251,191,36,0.04) 100%)',
                        border: '1px solid rgba(251,191,36,0.15)',
                      }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Lightbulb className="w-4 h-4 text-amber-500" />
                        <h4 className="font-semibold text-sm text-foreground">관계 팁</h4>
                      </div>
                      <div className="space-y-2">
                        {person.insight.tips.map((tip, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                            <span className="text-[13px] text-amber-800/80">{tip}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div 
                  className="py-16 text-center rounded-2xl"
                  style={{ 
                    background: 'rgba(255,255,255,0.8)',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  }}
                >
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: `${color}10` }}
                  >
                    <Sparkles className="w-7 h-7" style={{ color }} />
                  </div>
                  <p className="text-sm font-medium text-foreground/60">아직 분석 중이에요</p>
                  <p className="text-xs text-foreground/40 mt-1">곧 맞춤형 인사이트를 받아보실 수 있어요</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>

      <div 
        className="absolute bottom-0 left-0 right-0 mx-4 mb-3 rounded-[20px] backdrop-blur-2xl overflow-hidden"
        style={{ 
          background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(168,85,247,0.08) 50%, rgba(236,72,153,0.06) 100%)',
          boxShadow: '0 -4px 24px rgba(139,92,246,0.15), inset 0 1px 0 rgba(255,255,255,0.5)',
          border: '1px solid rgba(139,92,246,0.18)',
        }}
      >
        <div className="px-3 py-2 flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #EC4899 100%)' }}
          >
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAskAI()}
            onFocus={(e) => e.target.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            placeholder={`${person.name}님과의 관계에서 도움이 필요하신가요?`}
            className="flex-1 bg-transparent text-[12px] text-foreground placeholder:text-foreground/45 focus:outline-none"
            data-testid="person-chat-input"
          />
          
          {/* History button */}
          <motion.button
            onClick={() => setShowChatHistory(true)}
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.12)' }}
            whileTap={{ scale: 0.9 }}
            data-testid="person-chat-history-btn"
          >
            <History className="w-3.5 h-3.5 text-violet-500" />
          </motion.button>
          
          <motion.button
            onClick={handleAskAI}
            disabled={!chatInput.trim()}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-all"
            style={{ 
              background: chatInput.trim() 
                ? 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)'
                : 'rgba(139,92,246,0.15)',
              boxShadow: chatInput.trim() ? '0 2px 10px rgba(139,92,246,0.4)' : 'none',
            }}
            whileTap={{ scale: 0.9 }}
            data-testid="person-chat-send"
          >
            <Send className="w-3.5 h-3.5" style={{ color: chatInput.trim() ? '#fff' : 'rgba(139,92,246,0.5)' }} />
          </motion.button>

          </div>
      </div>
      
      {/* Chat Conversation Panel */}
      <AnimatePresence>
        {showChatPanel && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute bottom-0 left-0 right-0 z-40"
            style={{ height: '60%' }}
          >
            <div 
              className="h-full rounded-t-[28px] overflow-hidden flex flex-col"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.96) 100%)',
                boxShadow: '0 -8px 32px rgba(139,92,246,0.2), inset 0 1px 0 rgba(255,255,255,0.8)',
                border: '1px solid rgba(139,92,246,0.15)',
                backdropFilter: 'blur(20px)',
              }}
            >
              {/* Chat Header */}
              <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-violet-100/50">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ background: `linear-gradient(135deg, ${color}20 0%, ${color}10 100%)` }}
                  >
                    <Sparkles className="w-3.5 h-3.5" style={{ color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[13px] text-foreground">{person.name}님 AI 상담</h3>
                  </div>
                </div>
                <motion.button
                  onClick={closeChatPanel}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(0,0,0,0.05)' }}
                  whileTap={{ scale: 0.9 }}
                  data-testid="close-chat-panel"
                >
                  <X className="w-4 h-4 text-foreground/60" />
                </motion.button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                {currentConversation.map((msg, idx) => (
                  <div key={idx} className="space-y-2">
                    {/* User message */}
                    <div className="flex justify-end">
                      <div 
                        className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-br-lg"
                        style={{ 
                          background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
                          boxShadow: '0 2px 12px rgba(124,58,237,0.35)',
                          border: '1px solid rgba(124,58,237,0.5)',
                        }}
                      >
                        <p className="text-[13px] text-white leading-relaxed">{msg.query}</p>
                      </div>
                    </div>
                    
                    {/* AI response - 티키타카 스타일 */}
                    {msg.response ? (
                      <div className="space-y-2">
                        {msg.response.split('\n\n').filter(s => s.trim()).map((section, sIdx, arr) => {
                          const isHighlight = section.startsWith('💡');
                          const isAction = section.startsWith('🎯');
                          const isMessage = section.startsWith('💬');
                          const isTip = section.startsWith('⚡');
                          const isQuestion = section.includes('?') && sIdx === arr.length - 1;
                          
                          let bgStyle = { background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.04)' };
                          if (isHighlight) bgStyle = { background: `${color}12`, border: `1px solid ${color}20` };
                          if (isAction) bgStyle = { background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.15)' };
                          if (isMessage) bgStyle = { background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)' };
                          if (isTip) bgStyle = { background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.15)' };
                          if (isQuestion) bgStyle = { background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(236,72,153,0.06) 100%)', border: '1px solid rgba(139,92,246,0.2)' };
                          
                          return (
                            <motion.div 
                              key={sIdx}
                              className="flex justify-start"
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ duration: 0.3, delay: sIdx * 0.15 }}
                            >
                              <div className="flex items-start gap-2 max-w-[90%]">
                                {sIdx === 0 ? (
                                  <div 
                                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                                    style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #EC4899 100%)' }}
                                  >
                                    <Sparkles className="w-3 h-3 text-white" />
                                  </div>
                                ) : (
                                  <div className="w-6 shrink-0" />
                                )}
                                <div 
                                  className="px-3 py-2.5 rounded-xl flex-1"
                                  style={{ 
                                    ...bgStyle,
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
                                  }}
                                >
                                  {section.split('\n').map((line, lIdx) => (
                                    <p 
                                      key={lIdx} 
                                      className={`text-[12px] leading-relaxed ${
                                        lIdx === 0 && (isHighlight || isAction || isMessage || isTip) 
                                          ? 'font-semibold text-foreground' 
                                          : isQuestion 
                                            ? 'text-foreground font-medium'
                                            : 'text-foreground/75'
                                      }`}
                                    >
                                      {line}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      /* Typing indicator */
                      <div className="flex justify-start">
                        <div className="flex items-start gap-2">
                          <div 
                            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #EC4899 100%)' }}
                          >
                            <Sparkles className="w-3 h-3 text-white" />
                          </div>
                          <div 
                            className="px-4 py-3 rounded-2xl rounded-tl-lg"
                            style={{ 
                              background: 'rgba(255,255,255,0.9)',
                              border: '1px solid rgba(0,0,0,0.04)',
                            }}
                          >
                            <div className="flex gap-1">
                              {[0, 0.15, 0.3].map((delay, i) => (
                                <motion.div 
                                  key={i}
                                  animate={{ opacity: [0.3, 1, 0.3] }} 
                                  transition={{ repeat: Infinity, duration: 0.8, delay }} 
                                  className="w-2 h-2 rounded-full bg-purple-400" 
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Chat Input inside panel */}
              <div className="px-4 pb-4 pt-2 border-t border-violet-100/30">
                <div 
                  className="flex items-center gap-2 px-3 py-2 rounded-2xl"
                  style={{ 
                    background: 'rgba(139,92,246,0.06)',
                    border: '1px solid rgba(139,92,246,0.1)',
                  }}
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAskAI()}
                    placeholder="추가 질문을 입력하세요..."
                    className="flex-1 bg-transparent text-[13px] text-foreground placeholder:text-foreground/40 focus:outline-none"
                    data-testid="person-chat-panel-input"
                  />
                  <motion.button
                    onClick={handleAskAI}
                    disabled={!chatInput.trim() || isTyping}
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ 
                      background: chatInput.trim() && !isTyping
                        ? 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)'
                        : 'rgba(139,92,246,0.15)',
                    }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Send className="w-3.5 h-3.5" style={{ color: chatInput.trim() && !isTyping ? '#fff' : 'rgba(139,92,246,0.5)' }} />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* AI Chat History Panel */}
      <AnimatePresence>
        {showChatHistory && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-0 left-0 right-0 z-50"
            style={{ height: '75%' }}
          >
            <div 
              className="h-full rounded-t-[28px] overflow-hidden flex flex-col"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.96) 100%)',
                boxShadow: '0 -8px 32px rgba(139,92,246,0.2), inset 0 1px 0 rgba(255,255,255,0.8)',
                border: '1px solid rgba(139,92,246,0.15)',
                backdropFilter: 'blur(20px)',
              }}
            >
              {/* History Header */}
              <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-violet-100/50">
                <div className="flex items-center gap-2.5">
                  <div 
                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: `linear-gradient(135deg, ${color}20 0%, ${color}10 100%)` }}
                  >
                    <History className="w-4 h-4" style={{ color }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{person.name}님 AI 상담 히스토리</h3>
                    <p className="text-[10px] text-foreground/50">{personChatHistory.length}개의 대화</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => setShowChatHistory(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(0,0,0,0.05)' }}
                  whileTap={{ scale: 0.9 }}
                  data-testid="close-person-history"
                >
                  <X className="w-4 h-4 text-foreground/60" />
                </motion.button>
              </div>

              {/* Filter tabs */}
              <div className="px-5 py-2 flex gap-2 border-b border-violet-50/50">
                {[
                  { id: 'all', label: '전체' },
                  { id: 'starred', label: '저장됨' },
                ].map(tab => (
                  <motion.button
                    key={tab.id}
                    onClick={() => setChatHistoryFilter(tab.id as 'all' | 'starred')}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      chatHistoryFilter === tab.id 
                        ? 'text-white' 
                        : 'text-foreground/60 bg-foreground/5'
                    }`}
                    style={chatHistoryFilter === tab.id ? { 
                      background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                      boxShadow: `0 2px 8px ${color}30`,
                    } : {}}
                    whileTap={{ scale: 0.95 }}
                  >
                    {tab.id === 'starred' && <Star className="w-3 h-3 inline-block mr-1" />}
                    {tab.label}
                  </motion.button>
                ))}
              </div>

              {/* History List */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
                {filteredChatHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
                      style={{ background: `${color}10` }}
                    >
                      <History className="w-6 h-6" style={{ color }} />
                    </div>
                    <p className="text-sm text-foreground/60">
                      {chatHistoryFilter === 'starred' ? '저장된 대화가 없어요' : '아직 대화 기록이 없어요'}
                    </p>
                    <p className="text-xs text-foreground/40 mt-1">
                      {chatHistoryFilter === 'starred' ? '별표로 중요한 대화를 저장해보세요' : `${person.name}님에 대해 AI에게 물어보세요`}
                    </p>
                  </div>
                ) : (
                  filteredChatHistory.map((session) => (
                    <motion.div
                      key={session.id}
                      className="rounded-2xl overflow-hidden"
                      style={{
                        background: 'rgba(255,255,255,0.9)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        border: '1px solid rgba(0,0,0,0.04)',
                      }}
                      whileTap={{ scale: 0.98 }}
                      layout
                    >
                      <div className="p-3.5">
                        <div className="flex items-start gap-3">
                          {/* Date Column */}
                          <div className="flex flex-col items-center shrink-0 w-10">
                            <div 
                              className="w-8 h-8 rounded-lg flex items-center justify-center mb-1"
                              style={{ background: `${color}12` }}
                            >
                              <Clock className="w-3.5 h-3.5" style={{ color }} />
                            </div>
                            <span className="text-[9px] text-foreground/50 text-center">{formatHistoryDate(session.date)}</span>
                          </div>
                          
                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-medium text-foreground truncate">{session.preview}</p>
                                <p className="text-[11px] text-foreground/50 mt-0.5 line-clamp-2">{session.query}</p>
                              </div>
                              
                              <motion.button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleHistoryStar(session.id);
                                }}
                                className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
                                style={{ background: session.starred ? 'rgba(251,191,36,0.15)' : 'transparent' }}
                                whileTap={{ scale: 0.85 }}
                              >
                                <Star 
                                  className="w-3.5 h-3.5" 
                                  style={{ 
                                    color: session.starred ? '#F59E0B' : 'rgba(0,0,0,0.2)',
                                    fill: session.starred ? '#F59E0B' : 'transparent',
                                  }} 
                                />
                              </motion.button>
                            </div>
                            
                            {/* Preview of response */}
                            <div 
                              className="mt-2 p-2 rounded-lg text-[11px] text-foreground/60 line-clamp-2"
                              style={{ background: `${color}06` }}
                            >
                              {session.response}
                            </div>
                            
                            {/* Load button */}
                            <motion.button
                              onClick={() => loadHistorySession(session)}
                              className="mt-2 w-full py-2 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1"
                              style={{ 
                                background: `${color}10`,
                                color: color,
                              }}
                              whileTap={{ scale: 0.98 }}
                              data-testid={`load-history-${session.id}`}
                            >
                              이 대화 보기
                              <ChevronRight className="w-3 h-3" />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Event Creation Modal */}
      <AnimatePresence>
        {showEventModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
            onClick={() => setShowEventModal(false)}
            data-testid="event-modal-backdrop"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-[340px] rounded-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.92) 100%)',
                boxShadow: '0 25px 50px rgba(0,0,0,0.15), inset 0 1px 1px rgba(255,255,255,0.8)',
                border: '1px solid rgba(255,255,255,0.5)',
              }}
              onClick={e => e.stopPropagation()}
              data-testid="event-modal"
            >
              {/* Modal Header */}
              <div className="relative px-5 pt-5 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.2) 0%, rgba(168,85,247,0.15) 100%)',
                        border: '1px solid rgba(139,92,246,0.2)',
                      }}
                    >
                      <Calendar className="w-4 h-4 text-purple-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-foreground/90">일정 추가</h2>
                  </div>
                  <button
                    onClick={() => setShowEventModal(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:bg-foreground/5"
                    data-testid="button-close-modal"
                  >
                    <X className="w-5 h-5 text-foreground/50" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="px-5 pb-5 space-y-4">
                {/* Event Type Selector */}
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-foreground/60 uppercase tracking-wide">유형</label>
                  <div className="flex gap-2 flex-wrap">
                    {Object.entries(eventTypeConfig).map(([type, config]) => {
                      const Icon = config.icon;
                      const isSelected = eventForm.type === type;
                      return (
                        <button
                          key={type}
                          onClick={() => {
                            const personData = findPerson();
                            const autoRecurring = type === 'birthday' || type === 'anniversary';
                            const defaultTitle = type === 'birthday' 
                              ? `${personData?.person.name || ''} 생일` 
                              : type === 'anniversary' 
                                ? `${personData?.person.name || ''} 기념일`
                                : eventForm.title;
                            setEventForm({ ...eventForm, type, isRecurring: autoRecurring, title: defaultTitle });
                          }}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all"
                          style={{
                            background: isSelected 
                              ? `linear-gradient(135deg, ${config.color}20 0%, ${config.color}10 100%)`
                              : 'rgba(0,0,0,0.03)',
                            border: `1px solid ${isSelected ? config.color + '40' : 'transparent'}`,
                            color: isSelected ? config.color : 'inherit',
                          }}
                          data-testid={`event-type-${type}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span className="text-xs font-medium">{config.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Title Input */}
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-foreground/60 uppercase tracking-wide">제목</label>
                  <input
                    type="text"
                    value={eventForm.title}
                    onChange={e => setEventForm({ ...eventForm, title: e.target.value })}
                    placeholder="일정 제목을 입력하세요"
                    className="w-full px-4 py-3 rounded-xl text-sm transition-all outline-none"
                    style={{
                      background: 'rgba(0,0,0,0.03)',
                      border: '1px solid rgba(0,0,0,0.05)',
                    }}
                    data-testid="input-event-title"
                  />
                </div>

                {/* Date Input */}
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-foreground/60 uppercase tracking-wide">날짜</label>
                  <input
                    type="date"
                    value={eventForm.date}
                    onChange={e => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-sm transition-all outline-none"
                    style={{
                      background: 'rgba(0,0,0,0.03)',
                      border: '1px solid rgba(0,0,0,0.05)',
                    }}
                    data-testid="input-event-date"
                  />
                </div>

                {/* Note Input */}
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-foreground/60 uppercase tracking-wide">메모</label>
                  <textarea
                    value={eventForm.note}
                    onChange={e => setEventForm({ ...eventForm, note: e.target.value })}
                    placeholder="메모를 입력하세요 (선택)"
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl text-sm transition-all outline-none resize-none"
                    style={{
                      background: 'rgba(0,0,0,0.03)',
                      border: '1px solid rgba(0,0,0,0.05)',
                    }}
                    data-testid="input-event-note"
                  />
                </div>

                {/* Recurring Toggle */}
                <div 
                  className="flex items-center justify-between px-4 py-3 rounded-xl"
                  style={{
                    background: 'rgba(0,0,0,0.03)',
                    border: '1px solid rgba(0,0,0,0.05)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Repeat className="w-4 h-4 text-purple-500" />
                    <span className="text-sm text-foreground/80">매년 반복</span>
                  </div>
                  <button
                    onClick={() => setEventForm({ ...eventForm, isRecurring: !eventForm.isRecurring })}
                    className="relative w-11 h-6 rounded-full transition-all duration-300"
                    style={{
                      background: eventForm.isRecurring 
                        ? 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)'
                        : 'rgba(0,0,0,0.1)',
                    }}
                    data-testid="toggle-recurring"
                  >
                    <motion.div
                      className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                      animate={{ left: eventForm.isRecurring ? 24 : 4 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>

                {/* Submit Button */}
                <motion.button
                  onClick={() => {
                    if (eventForm.title && eventForm.date) {
                      createEventMutation.mutate({
                        type: eventForm.type,
                        personId: personId,
                        title: eventForm.title,
                        date: eventForm.date,
                        note: eventForm.note,
                        isRecurring: eventForm.isRecurring,
                      });
                    }
                  }}
                  disabled={!eventForm.title || !eventForm.date || createEventMutation.isPending}
                  className="w-full py-3.5 rounded-2xl text-white font-medium text-sm transition-all disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)',
                    boxShadow: '0 4px 15px rgba(139,92,246,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  data-testid="button-create-event"
                >
                  {createEventMutation.isPending ? '저장 중...' : '일정 저장'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
