import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Mail, Heart, BookOpen, BarChart3, Gift, Check, ChevronRight, AlertTriangle, Clock, Sparkles, X, Calendar, MessageSquare, TrendingUp, User, CalendarDays, Cake, PartyPopper, Users, Briefcase, HeartHandshake, GraduationCap, Globe, Archive, LayoutDashboard, Plus, Repeat, Phone, Target, Compass, Send, MessageCircle, Reply, AlertCircle, TrendingDown, HelpCircle, Sunset, Moon, Sun, Trophy, Award, Star, Zap } from 'lucide-react';
import { notifications as staticNotifications, relationshipGroups as staticRelationshipGroups, upcomingEvents as staticUpcomingEvents } from '@/lib/data';
import type { Notification, RelationshipGroup, UpcomingEvent } from '@/lib/data';
import { useLocation } from 'wouter';
import { useNotifications, useEvents, useRelationships } from '@/hooks/useRelationships';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

const categoryIcons: Record<string, any> = {
  'family': Heart,
  'work': Briefcase,
  'lover': HeartHandshake,
  'friend': Users,
  'mentor': GraduationCap,
  'social': Globe,
  'archive': Archive,
};

const iconMap: Record<string, any> = {
  // 기본
  'mail': Mail,
  'heart': Heart,
  'book-open': BookOpen,
  'bar-chart': BarChart3,
  'gift': Gift,
  // 관계 유지
  'phone': Phone,
  'users': Users,
  // 목표 대비 괴리
  'target': Target,
  'compass': Compass,
  // 행동 제안
  'send': Send,
  'calendar': Calendar,
  'briefcase': Briefcase,
  // 답장 미루기 방지
  'clock': Clock,
  'message-circle': MessageCircle,
  'reply': Reply,
  // 관계 위험 신호
  'alert-triangle': AlertTriangle,
  'alert-circle': AlertCircle,
  'trending-down': TrendingDown,
  // 중요한 날 대비
  'cake': Cake,
  // 감정 체크 질문
  'help-circle': HelpCircle,
  // 하루 회고
  'sunset': Sunset,
  'moon': Moon,
  'sun': Sun,
  // 관계 리워드
  'trophy': Trophy,
  'award': Award,
  'star': Star,
  'zap': Zap,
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

const priorityConfig = {
  high: { color: '#EF4444', bgColor: 'rgba(239,68,68,0.15)', label: '긴급', icon: AlertTriangle },
  medium: { color: '#F59E0B', bgColor: 'rgba(245,158,11,0.15)', label: '중요', icon: Clock },
  low: { color: '#3B82F6', bgColor: 'rgba(59,130,246,0.15)', label: '참고', icon: Sparkles },
};

const insights = [
  {
    type: 'warning',
    category: '연인',
    color: 'hsl(340, 85%, 60%)',
    title: '연인 관계 주의 필요',
    description: '수진님과 21일째 연락이 없어요.',
    action: '지금 연락하기',
  },
  {
    type: 'tip',
    category: '가족',
    color: 'hsl(255, 85%, 65%)',
    title: '아들과의 시간 확보하세요',
    description: '주 2시간 이상 1:1 시간을 권장합니다.',
    action: '활동 계획하기',
  },
  {
    type: 'positive',
    category: '가족',
    color: 'hsl(255, 85%, 65%)',
    title: '내 가정 관계 양호',
    description: '관계 점수가 평균 87%로 건강해요!',
    action: null,
  },
];

const detailInfo: Record<string, { tip: string; lastContact: string; relationScore: number; suggestedTime: string }> = {
  'n1': { tip: '짧은 안부 문자가 큰 효과를 줘요', lastContact: '9일 전', relationScore: 72, suggestedTime: '오늘 저녁 8시' },
  'n2': { tip: '특별한 장소보다 함께하는 시간이 중요해요', lastContact: '3주 전', relationScore: 65, suggestedTime: '이번 주 토요일' },
  'n3': { tip: '근황 공유는 관계 유지의 핵심이에요', lastContact: '1개월 전', relationScore: 58, suggestedTime: '이번 주 중' },
  'n4': { tip: '목표 대비 실제 시간을 늘려보세요', lastContact: '2일 전', relationScore: 45, suggestedTime: '매일 10분씩' },
  'n5': { tip: '미리 준비한 축하는 더 큰 감동을 줘요', lastContact: '1주 전', relationScore: 82, suggestedTime: '생일 당일 오전' },
  'n6': { tip: '정기적인 보고는 신뢰를 쌓는 지름길', lastContact: '2일 전', relationScore: 70, suggestedTime: '내일 오전' },
  'n7': { tip: '짧은 통화도 큰 의미가 있어요', lastContact: '5일 전', relationScore: 68, suggestedTime: '오늘 저녁' },
  'n8': { tip: '힘든 시기에 먼저 연락하면 더 깊어져요', lastContact: '3일 전', relationScore: 75, suggestedTime: '지금 바로' },
  'n9': { tip: '작은 서프라이즈가 관계를 살려요', lastContact: '1주 전', relationScore: 42, suggestedTime: '이번 주말' },
  'n10': { tip: '균형 잡힌 시간 배분이 건강한 관계의 시작', lastContact: '오늘', relationScore: 55, suggestedTime: '매일 점검' },
};

interface AlertsProps {
  initialTab?: 'overview' | 'notifications' | 'events';
  eventPersonId?: string;
  onClearEventPerson?: () => void;
}

const eventTypeLabels: Record<string, string> = {
  'birthday': '생일',
  'anniversary': '기념일',
  'meeting': '약속',
  'reminder': '알림',
  'custom': '기타',
};

export default function Alerts({ initialTab = 'overview', eventPersonId, onClearEventPerson }: AlertsProps) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'notifications' | 'events'>(initialTab);
  const [, setLocation] = useLocation();
  
  // Event creation modal state
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    type: 'meeting' as string,
    personId: '' as string,
    title: '',
    date: '',
    note: '',
    isRecurring: false,
  });
  
  const queryClient = useQueryClient();

  const { data: apiNotifications } = useNotifications();
  const { data: apiEvents } = useEvents();
  const { data: apiGroups } = useRelationships();

  // Handle eventPersonId from navigation (when coming from People page)
  useEffect(() => {
    if (eventPersonId && apiGroups) {
      const relationshipGroups = (apiGroups && apiGroups.length > 0) ? apiGroups : staticRelationshipGroups;
      let personName = '';
      for (const group of relationshipGroups) {
        for (const sub of group.subCategories || []) {
          const found = sub.members?.find(m => m.id === eventPersonId);
          if (found) {
            personName = found.name;
            break;
          }
        }
        if (personName) break;
      }
      
      setActiveTab('events');
      setNewEvent({
        type: 'meeting',
        personId: eventPersonId,
        title: personName ? `${personName} 약속` : '',
        date: '',
        note: '',
        isRecurring: false,
      });
      setShowAddEventModal(true);
      onClearEventPerson?.();
    }
  }, [eventPersonId, apiGroups]);

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: async (eventData: { type: string; personId: string; title: string; date: string; note: string; isRecurring: boolean }) => {
      return apiRequest('POST', '/api/events', {
        type: eventData.type,
        personId: eventData.personId,
        title: eventData.title,
        date: eventData.date,
        note: eventData.note || null,
        isRecurring: eventData.isRecurring,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setShowAddEventModal(false);
      setNewEvent({ type: 'meeting', personId: '', title: '', date: '', note: '', isRecurring: false });
    },
  });

  const notifications = (apiNotifications && apiNotifications.length > 0) ? apiNotifications : staticNotifications;
  const relationshipGroups = (apiGroups && apiGroups.length > 0) ? apiGroups : staticRelationshipGroups;

  // Helper to find person name from relationships data
  const findPersonName = (personId: string): string => {
    for (const group of relationshipGroups) {
      for (const subCat of group.subCategories) {
        const person = subCat.members.find(m => m.id === personId);
        if (person) return person.name;
      }
    }
    return '알 수 없음';
  };

  // Helper to find group id from person id
  const findGroupIdByPersonId = (personId: string): string => {
    for (const group of relationshipGroups) {
      for (const subCat of group.subCategories) {
        const person = subCat.members.find(m => m.id === personId);
        if (person) return group.id;
      }
    }
    return '';
  };

  // Get all people from relationships for picker
  const getAllPeople = () => {
    const people: { id: string; name: string; role: string; groupName: string; groupColor: string }[] = [];
    for (const group of relationshipGroups) {
      for (const subCat of group.subCategories) {
        for (const member of subCat.members) {
          people.push({
            id: member.id,
            name: member.name,
            role: member.role,
            groupName: group.name,
            groupColor: group.color,
          });
        }
      }
    }
    return people;
  };
  
  const allPeople = getAllPeople();

  const handleCreateEvent = () => {
    if (!newEvent.personId || !newEvent.title || !newEvent.date) return;
    createEventMutation.mutate(newEvent);
  };

  // Transform API events to match static data format
  const upcomingEvents: UpcomingEvent[] = (apiEvents && apiEvents.length > 0) 
    ? apiEvents.map((event: any) => {
        const eventDate = new Date(event.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const eventDay = new Date(eventDate);
        eventDay.setHours(0, 0, 0, 0);
        const daysUntil = Math.ceil((eventDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        return {
          id: event.id,
          personId: event.personId,
          personName: findPersonName(event.personId),
          groupId: event.groupId || findGroupIdByPersonId(event.personId),
          type: event.type,
          title: event.title,
          date: eventDate,
          daysUntil,
          note: event.note,
        };
      })
    : staticUpcomingEvents;

  const handleComplete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCompletedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredNotifications = notifications
    .filter(n => {
      if (filter === 'pending') return !completedIds.has(n.id);
      if (filter === 'completed') return completedIds.has(n.id);
      return true;
    })
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  const getGroupColor = (groupId: string) => {
    return relationshipGroups.find(g => g.id === groupId)?.color || '#8B5CF6';
  };

  const getGroupName = (groupId: string) => {
    return relationshipGroups.find(g => g.id === groupId)?.name || null;
  };

  const getCategoryStats = () => {
    return relationshipGroups.map(group => {
      const totalMembers = group.subCategories.reduce((sum, sub) => sum + sub.members.length, 0);
      const Icon = categoryIcons[group.id] || Users;
      return {
        ...group,
        totalMembers,
        Icon,
      };
    });
  };

  const categoryStats = getCategoryStats();
  const overallScore = Math.round(categoryStats.reduce((sum, c) => sum + c.satisfaction, 0) / categoryStats.length);
  const pendingCount = notifications.length - completedIds.size;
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
    <div className="h-full flex flex-col overflow-hidden relative">
      <div className="px-5 pt-3 pb-2 shrink-0">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
              boxShadow: '0 4px 12px rgba(236,72,153,0.3)',
            }}
          >
            <HeartHandshake className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-base font-bold text-foreground">온기 허브</h1>
            <p className="text-[10px] text-foreground/50">관계 케어 중심</p>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="px-2.5 py-1 rounded-lg flex items-center gap-1.5"
              style={{ background: 'rgba(139,92,246,0.1)' }}
            >
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span className="text-sm font-bold text-violet-600">{overallScore}%</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="px-5 pb-2 shrink-0">
        <div 
          className="flex gap-1 p-0.5 rounded-xl"
          style={{ background: 'rgba(0,0,0,0.04)' }}
        >
          {[
            { id: 'overview', label: '개요', icon: BarChart3 },
            { id: 'notifications', label: '알림', icon: Bell, count: pendingCount },
            { id: 'events', label: '일정', icon: CalendarDays, count: sortedEvents.length },
          ].map(tab => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'overview' | 'notifications' | 'events')}
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-[11px] font-medium transition-all"
              style={{
                background: activeTab === tab.id ? 'rgba(255,255,255,0.9)' : 'transparent',
                color: activeTab === tab.id ? '#7C3AED' : 'rgba(0,0,0,0.4)',
                boxShadow: activeTab === tab.id ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              }}
              whileTap={{ scale: 0.98 }}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
              {tab.count !== undefined && (
                <span 
                  className="px-1.5 py-0.5 rounded-full text-[9px]"
                  style={{
                    background: activeTab === tab.id ? 'rgba(124,58,237,0.15)' : 'rgba(0,0,0,0.06)',
                    color: activeTab === tab.id ? '#7C3AED' : 'rgba(0,0,0,0.4)',
                  }}
                >
                  {tab.count}
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 overflow-y-auto px-5 pb-4"
          >
            {/* 이번 주 관계 미션 */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-2xl mb-4"
              style={{
                background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(168,85,247,0.04) 100%)',
                border: '1px solid rgba(139,92,246,0.12)',
              }}
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)' }}>
                    <Sparkles className="w-3 h-3 text-violet-500" />
                  </div>
                  <span className="text-[11px] font-semibold text-foreground/80">이번 주 미션</span>
                </div>
                <span className="text-[10px] text-violet-500 font-medium">{completedIds.size}/3 완료</span>
              </div>
              
              <div className="space-y-1.5">
                {[
                  { id: 'm1', text: '가족에게 안부 전화하기', icon: Heart, color: '#8B5CF6' },
                  { id: 'm2', text: '친구와 커피 한 잔', icon: Users, color: '#3B82F6' },
                  { id: 'm3', text: '감사 표현 한 번 하기', icon: MessageSquare, color: '#EC4899' },
                ].map((mission, idx) => {
                  const isCompleted = completedIds.has(mission.id);
                  const MissionIcon = mission.icon;
                  return (
                    <motion.button
                      key={mission.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={(e) => handleComplete(mission.id, e)}
                      className="w-full p-2 rounded-xl flex items-center gap-2.5 transition-all"
                      style={{
                        background: isCompleted ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.6)',
                        border: isCompleted ? '1px solid rgba(34,197,94,0.2)' : '1px solid rgba(0,0,0,0.04)',
                      }}
                      whileTap={{ scale: 0.98 }}
                      data-testid={`mission-${mission.id}`}
                    >
                      <div 
                        className="w-5 h-5 rounded-md flex items-center justify-center transition-all"
                        style={{ 
                          background: isCompleted ? 'rgba(34,197,94,0.2)' : `${mission.color}15`,
                        }}
                      >
                        {isCompleted ? (
                          <Check className="w-3 h-3 text-green-500" />
                        ) : (
                          <MissionIcon className="w-3 h-3" style={{ color: mission.color }} />
                        )}
                      </div>
                      <span 
                        className="flex-1 text-left text-[11px] font-medium transition-all"
                        style={{ 
                          color: isCompleted ? 'rgba(34,197,94,0.8)' : 'rgba(0,0,0,0.7)',
                          textDecoration: isCompleted ? 'line-through' : 'none',
                        }}
                      >
                        {mission.text}
                      </span>
                      <div 
                        className="w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all"
                        style={{
                          borderColor: isCompleted ? '#22C55E' : 'rgba(0,0,0,0.15)',
                          background: isCompleted ? '#22C55E' : 'transparent',
                        }}
                      >
                        {isCompleted && <Check className="w-2.5 h-2.5 text-white" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* AI 인사이트 - 간소화 */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                <span className="text-[11px] font-semibold text-foreground/70">AI 인사이트</span>
              </div>
              
              {/* 가장 중요한 인사이트 1개만 강조 */}
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl"
                style={{
                  background: 'rgba(239,68,68,0.06)',
                  border: '1px solid rgba(239,68,68,0.12)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.12)' }}>
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[11px] font-semibold text-foreground">{insights[0].title}</span>
                    </div>
                    <p className="text-[10px] text-foreground/50">{insights[0].description}</p>
                  </div>
                  <motion.button
                    className="px-2.5 py-1.5 rounded-lg text-[10px] font-semibold shrink-0"
                    style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444' }}
                    whileTap={{ scale: 0.95 }}
                  >
                    연락
                  </motion.button>
                </div>
              </motion.div>

              {/* 나머지 인사이트는 작은 뱃지로 */}
              <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                {insights.slice(1).map((insight, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 + idx * 0.05 }}
                    className="shrink-0 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5"
                    style={{
                      background: insight.type === 'positive' ? 'rgba(34,197,94,0.06)' : `${insight.color}06`,
                      border: insight.type === 'positive' ? '1px solid rgba(34,197,94,0.1)' : `1px solid ${insight.color}08`,
                    }}
                  >
                    {insight.type === 'positive' ? (
                      <Heart className="w-3 h-3 text-green-500" />
                    ) : (
                      <Sparkles className="w-3 h-3" style={{ color: insight.color }} />
                    )}
                    <span className="text-[10px] text-foreground/60 whitespace-nowrap">{insight.title}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 다가오는 일정 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-3.5 h-3.5 text-violet-500" />
                  <span className="text-[11px] font-semibold text-foreground/70">다가오는 일정</span>
                </div>
                <button 
                  onClick={() => setActiveTab('events')}
                  className="text-[10px] text-violet-500 font-medium"
                >
                  더보기
                </button>
              </div>
              
              {/* 일정 리스트 형태로 간소화 */}
              <div className="space-y-1.5">
                {sortedEvents.slice(0, 3).map((event, idx) => {
                  const EventIcon = eventTypeIcons[event.type] || Calendar;
                  const eventColor = eventTypeColors[event.type];
                  
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => setLocation(`/person/${event.personId}`)}
                      className="p-2 rounded-xl cursor-pointer flex items-center gap-2.5"
                      style={{
                        background: 'rgba(255,255,255,0.6)',
                        border: '1px solid rgba(0,0,0,0.04)',
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div 
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: `${eventColor}12` }}
                      >
                        <EventIcon className="w-3.5 h-3.5" style={{ color: eventColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-foreground/80 truncate">{event.title}</p>
                        <p className="text-[9px] text-foreground/40">{event.personName}</p>
                      </div>
                      <span 
                        className="text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-md"
                        style={{ 
                          background: `${getDDayColor(event.daysUntil)}12`,
                          color: getDDayColor(event.daysUntil) 
                        }}
                      >
                        {getDDayText(event.daysUntil)}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : activeTab === 'notifications' ? (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="px-5 pb-2 shrink-0">
              <div 
                className="flex gap-1 p-0.5 rounded-lg"
                style={{ background: 'rgba(0,0,0,0.03)' }}
              >
                {(['all', 'pending', 'completed'] as const).map(f => (
                  <motion.button
                    key={f}
                    onClick={() => setFilter(f)}
                    className="flex-1 py-1.5 rounded-md text-[10px] font-medium transition-all"
                    style={{
                      background: filter === f ? 'rgba(255,255,255,0.9)' : 'transparent',
                      color: filter === f ? '#7C3AED' : 'rgba(0,0,0,0.4)',
                      boxShadow: filter === f ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                    }}
                    whileTap={{ scale: 0.98 }}
                    data-testid={`filter-${f}`}
                  >
                    {f === 'all' ? '전체' : f === 'pending' ? '대기중' : '완료'}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-4">
              <AnimatePresence mode="popLayout">
                {filteredNotifications.map((notification, index) => {
                  const Icon = iconMap[notification.icon] || Bell;
                  const isCompleted = completedIds.has(notification.id);
                  const priority = priorityConfig[notification.priority];
                  const groupColor = getGroupColor(notification.groupId);

                  return (
                    <motion.div
                      key={notification.id}
                      layout
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -100, scale: 0.9 }}
                      transition={{ duration: 0.25, delay: index * 0.03 }}
                      onClick={() => setSelectedNotification(notification)}
                      className="mb-2 rounded-xl cursor-pointer transition-all overflow-hidden"
                      style={{
                        background: isCompleted 
                          ? 'rgba(0,0,0,0.02)'
                          : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                        border: isCompleted 
                          ? '1px solid rgba(0,0,0,0.04)'
                          : '1px solid rgba(255,255,255,0.6)',
                        boxShadow: isCompleted ? 'none' : '0 2px 8px rgba(0,0,0,0.04)',
                        opacity: isCompleted ? 0.6 : 1,
                      }}
                      data-testid={`notification-${notification.id}`}
                    >
                      <div className="p-2.5">
                        <div className="flex items-start gap-2">
                          <div 
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: isCompleted ? 'rgba(0,0,0,0.04)' : `${groupColor}12` }}
                          >
                            {isCompleted ? (
                              <Check className="w-3.5 h-3.5 text-green-500" />
                            ) : (
                              <Icon className="w-3.5 h-3.5" style={{ color: groupColor }} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 mb-0.5">
                              <span 
                                className="text-[8px] px-1.5 py-0.5 rounded-full font-medium"
                                style={{ 
                                  background: isCompleted ? 'rgba(34,197,94,0.1)' : priority.bgColor,
                                  color: isCompleted ? '#22C55E' : priority.color,
                                }}
                              >
                                {isCompleted ? '완료' : priority.label}
                              </span>
                              {getGroupName(notification.groupId) && (
                                <span 
                                  className="text-[8px] px-1.5 py-0.5 rounded-full font-medium"
                                  style={{ background: `${groupColor}10`, color: groupColor }}
                                >
                                  {getGroupName(notification.groupId)}
                                </span>
                              )}
                              <span className="text-[8px] text-foreground/30 ml-auto">{notification.timestamp}</span>
                            </div>
                            <p className={`text-[10px] leading-relaxed ${isCompleted ? 'text-foreground/40 line-through' : 'text-foreground/70'}`}>
                              {notification.message}
                            </p>
                          </div>
                          <motion.button
                            onClick={(e) => handleComplete(notification.id, e)}
                            className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all"
                            style={{ background: isCompleted ? 'rgba(34,197,94,0.15)' : 'rgba(0,0,0,0.04)' }}
                            whileTap={{ scale: 0.9 }}
                            data-testid={`complete-${notification.id}`}
                          >
                            <Check className="w-2.5 h-2.5" style={{ color: isCompleted ? '#22C55E' : 'rgba(0,0,0,0.3)' }} />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredNotifications.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-12"
                >
                  <div 
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: 'rgba(139,92,246,0.1)' }}
                  >
                    <Check className="w-5 h-5 text-violet-500" />
                  </div>
                  <p className="text-[12px] font-medium text-foreground/60">모든 알림을 확인했어요</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="events"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 overflow-y-auto px-5 pb-4"
          >
            <div className="space-y-2">
              {sortedEvents.map((event, idx) => {
                const EventIcon = eventTypeIcons[event.type] || Calendar;
                const eventColor = eventTypeColors[event.type];
                const groupColor = relationshipGroups.find(g => g.id === event.groupId)?.color || '#6B7280';
                
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => setLocation(`/person/${event.personId}`)}
                    className="p-3 rounded-xl cursor-pointer transition-all"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                      border: '1px solid rgba(255,255,255,0.6)',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    }}
                    whileTap={{ scale: 0.98 }}
                    data-testid={`event-${event.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: `${eventColor}12` }}
                      >
                        <EventIcon className="w-5 h-5" style={{ color: eventColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[11px] font-semibold text-foreground">{event.title}</span>
                          <span 
                            className="text-[8px] px-1.5 py-0.5 rounded-full font-medium"
                            style={{ background: `${groupColor}12`, color: groupColor }}
                          >
                            {event.personName}
                          </span>
                        </div>
                        {event.note && (
                          <p className="text-[9px] text-foreground/50 truncate">{event.note}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <span 
                          className="text-[13px] font-bold"
                          style={{ color: getDDayColor(event.daysUntil) }}
                        >
                          {getDDayText(event.daysUntil)}
                        </span>
                        <span className="text-[8px] text-foreground/40">
                          {event.date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-foreground/20 shrink-0" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedNotification && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
            onClick={() => setSelectedNotification(null)}
          >
            <div 
              className="absolute inset-0"
              style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[390px] rounded-t-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 100%)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 -10px 40px rgba(0,0,0,0.15)',
              }}
            >
              <div className="w-10 h-1 bg-black/10 rounded-full mx-auto mt-3" />
              
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${getGroupColor(selectedNotification.groupId)}12` }}
                    >
                      {(() => {
                        const Icon = iconMap[selectedNotification.icon] || Bell;
                        return <Icon className="w-5 h-5" style={{ color: getGroupColor(selectedNotification.groupId) }} />;
                      })()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span 
                          className="text-[9px] px-2 py-0.5 rounded-full font-semibold"
                          style={{ 
                            background: priorityConfig[selectedNotification.priority].bgColor,
                            color: priorityConfig[selectedNotification.priority].color,
                          }}
                        >
                          {priorityConfig[selectedNotification.priority].label}
                        </span>
                        {getGroupName(selectedNotification.groupId) && (
                          <span 
                            className="text-[9px] px-2 py-0.5 rounded-full font-medium"
                            style={{ 
                              background: `${getGroupColor(selectedNotification.groupId)}12`,
                              color: getGroupColor(selectedNotification.groupId),
                            }}
                          >
                            {getGroupName(selectedNotification.groupId)}
                          </span>
                        )}
                      </div>
                      <p className="text-[9px] text-foreground/40">{selectedNotification.timestamp}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedNotification(null)}
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.05)' }}
                  >
                    <X className="w-4 h-4 text-foreground/50" />
                  </button>
                </div>

                <p className="text-[12px] text-foreground leading-relaxed mb-4">
                  {selectedNotification.message}
                </p>

                {detailInfo[selectedNotification.id] && (
                  <div className="space-y-2 mb-4">
                    <div 
                      className="p-2.5 rounded-xl"
                      style={{ background: 'rgba(139,92,246,0.06)' }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="w-3 h-3 text-violet-500" />
                        <span className="text-[9px] font-semibold text-violet-600">AI 팁</span>
                      </div>
                      <p className="text-[10px] text-foreground/60">{detailInfo[selectedNotification.id].tip}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-2 rounded-xl text-center" style={{ background: 'rgba(0,0,0,0.03)' }}>
                        <p className="text-[8px] text-foreground/40 mb-0.5">마지막 연락</p>
                        <p className="text-[10px] font-semibold text-foreground/70">{detailInfo[selectedNotification.id].lastContact}</p>
                      </div>
                      <div className="p-2 rounded-xl text-center" style={{ background: 'rgba(0,0,0,0.03)' }}>
                        <p className="text-[8px] text-foreground/40 mb-0.5">관계 점수</p>
                        <p className="text-[10px] font-semibold" style={{ color: getGroupColor(selectedNotification.groupId) }}>
                          {detailInfo[selectedNotification.id].relationScore}%
                        </p>
                      </div>
                      <div className="p-2 rounded-xl text-center" style={{ background: 'rgba(0,0,0,0.03)' }}>
                        <p className="text-[8px] text-foreground/40 mb-0.5">추천 시간</p>
                        <p className="text-[10px] font-semibold text-foreground/70">{detailInfo[selectedNotification.id].suggestedTime}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <motion.button
                    onClick={() => handleComplete(selectedNotification.id)}
                    className="flex-1 py-2.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-2"
                    style={{
                      background: completedIds.has(selectedNotification.id) ? 'rgba(34,197,94,0.1)' : 'rgba(0,0,0,0.05)',
                      color: completedIds.has(selectedNotification.id) ? '#22C55E' : 'rgba(0,0,0,0.6)',
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {completedIds.has(selectedNotification.id) ? '완료됨' : '완료 표시'}
                  </motion.button>
                  <motion.button
                    className="flex-1 py-2.5 rounded-xl text-[11px] font-semibold text-white flex items-center justify-center gap-2"
                    style={{
                      background: `linear-gradient(135deg, ${getGroupColor(selectedNotification.groupId)} 0%, ${getGroupColor(selectedNotification.groupId)}CC 100%)`,
                      boxShadow: `0 4px 12px ${getGroupColor(selectedNotification.groupId)}40`,
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {selectedNotification.cta}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button for adding events */}
      {activeTab === 'events' && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddEventModal(true)}
          className="absolute bottom-5 right-4 w-14 h-14 rounded-full flex items-center justify-center shadow-lg z-40"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
            boxShadow: '0 8px 24px rgba(139,92,246,0.4)',
          }}
          data-testid="button-add-event"
        >
          <Plus className="w-6 h-6 text-white" />
        </motion.button>
      )}

      {/* Add Event Modal */}
      <AnimatePresence>
        {showAddEventModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
            onClick={() => setShowAddEventModal(false)}
          >
            <div 
              className="absolute inset-0"
              style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[390px] rounded-t-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 100%)',
                backdropFilter: 'blur(20px)',
                maxHeight: '85vh',
              }}
            >
              <div className="w-10 h-1 bg-black/10 rounded-full mx-auto mt-3" />
              
              <div className="p-5">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-foreground">새 일정 추가</h2>
                  <button
                    onClick={() => setShowAddEventModal(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.05)' }}
                    data-testid="button-close-add-event"
                  >
                    <X className="w-4 h-4 text-foreground/60" />
                  </button>
                </div>

                {/* Event Type Selection */}
                <div className="mb-4">
                  <label className="text-[11px] font-medium text-foreground/60 mb-2 block">일정 유형</label>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(eventTypeLabels).map(([type, label]) => {
                      const TypeIcon = eventTypeIcons[type] || Calendar;
                      const isSelected = newEvent.type === type;
                      return (
                        <button
                          key={type}
                          onClick={() => setNewEvent(prev => ({ 
                            ...prev, 
                            type,
                            isRecurring: type === 'birthday' || type === 'anniversary',
                          }))}
                          className="px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                          style={{
                            background: isSelected ? `${eventTypeColors[type]}15` : 'rgba(0,0,0,0.03)',
                            border: `1.5px solid ${isSelected ? eventTypeColors[type] : 'transparent'}`,
                          }}
                          data-testid={`button-type-${type}`}
                        >
                          <TypeIcon className="w-4 h-4" style={{ color: isSelected ? eventTypeColors[type] : '#9CA3AF' }} />
                          <span 
                            className="text-[11px] font-medium"
                            style={{ color: isSelected ? eventTypeColors[type] : '#6B7280' }}
                          >
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Person Selection */}
                <div className="mb-4">
                  <label className="text-[11px] font-medium text-foreground/60 mb-2 block">관련 인물</label>
                  <select
                    value={newEvent.personId}
                    onChange={(e) => {
                      const person = allPeople.find(p => p.id === e.target.value);
                      setNewEvent(prev => ({ 
                        ...prev, 
                        personId: e.target.value,
                        title: person && prev.type ? `${person.name} ${eventTypeLabels[prev.type] || '일정'}` : prev.title,
                      }));
                    }}
                    className="w-full px-4 py-3 rounded-xl text-[13px] text-foreground bg-transparent"
                    style={{ 
                      border: '1.5px solid rgba(0,0,0,0.08)',
                      outline: 'none',
                    }}
                    data-testid="select-person"
                  >
                    <option value="">인물을 선택하세요</option>
                    {allPeople.map((person) => (
                      <option key={person.id} value={person.id}>
                        {person.name} ({person.role} - {person.groupName})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Title */}
                <div className="mb-4">
                  <label className="text-[11px] font-medium text-foreground/60 mb-2 block">일정 제목</label>
                  <input
                    type="text"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="예: 민수 생일 파티"
                    className="w-full px-4 py-3 rounded-xl text-[13px] text-foreground"
                    style={{ 
                      border: '1.5px solid rgba(0,0,0,0.08)',
                      outline: 'none',
                      background: 'transparent',
                    }}
                    data-testid="input-title"
                  />
                </div>

                {/* Date */}
                <div className="mb-4">
                  <label className="text-[11px] font-medium text-foreground/60 mb-2 block">날짜</label>
                  <input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl text-[13px] text-foreground"
                    style={{ 
                      border: '1.5px solid rgba(0,0,0,0.08)',
                      outline: 'none',
                      background: 'transparent',
                    }}
                    data-testid="input-date"
                  />
                </div>

                {/* Recurring Toggle */}
                <div className="mb-4">
                  <button
                    onClick={() => setNewEvent(prev => ({ ...prev, isRecurring: !prev.isRecurring }))}
                    className="w-full px-4 py-3 rounded-xl flex items-center justify-between"
                    style={{ 
                      border: `1.5px solid ${newEvent.isRecurring ? 'rgba(139,92,246,0.3)' : 'rgba(0,0,0,0.08)'}`,
                      background: newEvent.isRecurring ? 'rgba(139,92,246,0.05)' : 'transparent',
                    }}
                    data-testid="toggle-recurring"
                  >
                    <div className="flex items-center gap-2">
                      <Repeat className="w-4 h-4" style={{ color: newEvent.isRecurring ? '#8B5CF6' : '#9CA3AF' }} />
                      <span className="text-[12px] font-medium" style={{ color: newEvent.isRecurring ? '#8B5CF6' : '#6B7280' }}>
                        매년 반복
                      </span>
                    </div>
                    <div 
                      className="w-10 h-5 rounded-full p-0.5 transition-colors"
                      style={{ background: newEvent.isRecurring ? '#8B5CF6' : 'rgba(0,0,0,0.1)' }}
                    >
                      <motion.div
                        className="w-4 h-4 rounded-full bg-white shadow"
                        animate={{ x: newEvent.isRecurring ? 20 : 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </div>
                  </button>
                  {newEvent.isRecurring && (
                    <p className="text-[10px] text-violet-500 mt-1.5 pl-1">
                      생일, 기념일 등 매년 반복되는 일정에 적합해요
                    </p>
                  )}
                </div>

                {/* Note */}
                <div className="mb-6">
                  <label className="text-[11px] font-medium text-foreground/60 mb-2 block">메모 (선택)</label>
                  <textarea
                    value={newEvent.note}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, note: e.target.value }))}
                    placeholder="추가 메모..."
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl text-[13px] text-foreground resize-none"
                    style={{ 
                      border: '1.5px solid rgba(0,0,0,0.08)',
                      outline: 'none',
                      background: 'transparent',
                    }}
                    data-testid="input-note"
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCreateEvent}
                  disabled={!newEvent.personId || !newEvent.title || !newEvent.date || createEventMutation.isPending}
                  className="w-full py-3.5 rounded-xl font-semibold text-[14px] text-white transition-all disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                    boxShadow: '0 4px 16px rgba(139,92,246,0.3)',
                  }}
                  data-testid="button-submit-event"
                >
                  {createEventMutation.isPending ? '추가 중...' : '일정 추가하기'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
