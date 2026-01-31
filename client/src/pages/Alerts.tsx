import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Mail, Heart, BookOpen, BarChart3, Gift, Check, ChevronRight, AlertTriangle, Clock, Sparkles, X, Calendar, MessageSquare, TrendingUp, User, CalendarDays, Cake, PartyPopper, Users, Briefcase } from 'lucide-react';
import { notifications, relationshipGroups, upcomingEvents } from '@/lib/data';
import type { Notification } from '@/lib/data';
import { useLocation } from 'wouter';

const iconMap: Record<string, any> = {
  'mail': Mail,
  'heart': Heart,
  'book-open': BookOpen,
  'bar-chart': BarChart3,
  'gift': Gift,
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

export default function Alerts() {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [activeTab, setActiveTab] = useState<'notifications' | 'events'>('notifications');
  const [, setLocation] = useLocation();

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

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'pending') return !completedIds.has(n.id);
    if (filter === 'completed') return completedIds.has(n.id);
    return true;
  });

  const getGroupColor = (groupId: string) => {
    return relationshipGroups.find(g => g.id === groupId)?.color || '#8B5CF6';
  };

  const getGroupName = (groupId: string) => {
    return relationshipGroups.find(g => g.id === groupId)?.name || '기타';
  };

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
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 pt-3 pb-3 shrink-0">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-3 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.8) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(139,92,246,0.12), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.9)',
            border: '1px solid rgba(255,255,255,0.7)',
          }}
        >
          <div 
            className="absolute inset-0 opacity-40"
            style={{
              background: 'linear-gradient(135deg, rgba(167,139,250,0.12) 0%, rgba(96,165,250,0.08) 50%, rgba(244,114,182,0.08) 100%)',
            }}
          />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                  boxShadow: '0 4px 16px rgba(139,92,246,0.4)',
                }}
              >
                <Bell className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold text-foreground">알림</h1>
                <p className="text-[10px] text-foreground/50">놓치기 쉬운 관계를 챙겨드려요</p>
              </div>
            </div>
            <motion.div
              className="flex flex-col items-end"
              animate={{ scale: pendingCount > 0 ? [1, 1.05, 1] : 1 }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span 
                className="text-xl font-bold"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {pendingCount}
              </span>
              <span className="text-[9px] text-foreground/40 font-medium">대기중</span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <div className="px-5 pb-3 shrink-0">
        <div 
          className="flex gap-1 p-1 rounded-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.4) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.5)',
          }}
        >
          {[
            { id: 'notifications', label: '알림', icon: Bell, count: pendingCount },
            { id: 'events', label: '다가오는 일정', icon: CalendarDays, count: sortedEvents.length },
          ].map(tab => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'notifications' | 'events')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-[11px] font-semibold transition-all relative"
              style={{
                color: activeTab === tab.id ? '#fff' : 'rgba(0,0,0,0.5)',
              }}
              data-testid={`main-tab-${tab.id}`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeMainTab"
                  className="absolute inset-0 rounded-lg"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                    boxShadow: '0 2px 8px rgba(139,92,246,0.4)',
                  }}
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
                <span 
                  className="px-1.5 py-0.5 rounded-full text-[9px]"
                  style={{
                    background: activeTab === tab.id ? 'rgba(255,255,255,0.25)' : 'rgba(139,92,246,0.15)',
                    color: activeTab === tab.id ? '#fff' : '#8B5CF6',
                  }}
                >
                  {tab.count}
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'notifications' ? (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="px-5 pb-3 shrink-0">
              <div 
                className="flex gap-1 p-0.5 rounded-lg"
                style={{
                  background: 'rgba(0,0,0,0.04)',
                }}
              >
                {(['all', 'pending', 'completed'] as const).map(f => (
                  <motion.button
                    key={f}
                    onClick={() => setFilter(f)}
                    className="flex-1 py-1.5 rounded-md text-[10px] font-medium transition-all"
                    style={{
                      background: filter === f ? 'rgba(255,255,255,0.9)' : 'transparent',
                      color: filter === f ? '#7C3AED' : 'rgba(0,0,0,0.4)',
                      boxShadow: filter === f ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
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
                  const detail = detailInfo[notification.id] || { tip: '관계를 소중히 여기세요', lastContact: '최근', relationScore: 70, suggestedTime: '가능한 빨리' };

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
                      <div className="p-3">
                        <div className="flex items-start gap-2.5">
                          <div 
                            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                            style={{ 
                              background: isCompleted ? 'rgba(0,0,0,0.04)' : `${groupColor}15`,
                            }}
                          >
                            {isCompleted ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Icon className="w-4 h-4" style={{ color: groupColor }} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span 
                                className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                                style={{ 
                                  background: isCompleted ? 'rgba(34,197,94,0.1)' : priority.bgColor,
                                  color: isCompleted ? '#22C55E' : priority.color,
                                }}
                              >
                                {isCompleted ? '완료' : priority.label}
                              </span>
                              <span 
                                className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                                style={{ background: `${groupColor}10`, color: groupColor }}
                              >
                                {getGroupName(notification.groupId)}
                              </span>
                              <span className="text-[9px] text-foreground/30 ml-auto">{notification.timestamp}</span>
                            </div>
                            <p className={`text-[11px] leading-relaxed ${isCompleted ? 'text-foreground/40 line-through' : 'text-foreground/70'}`}>
                              {notification.message}
                            </p>
                          </div>
                          <motion.button
                            onClick={(e) => handleComplete(notification.id, e)}
                            className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all"
                            style={{
                              background: isCompleted ? 'rgba(34,197,94,0.15)' : 'rgba(0,0,0,0.04)',
                            }}
                            whileTap={{ scale: 0.9 }}
                            data-testid={`complete-${notification.id}`}
                          >
                            <Check className="w-3 h-3" style={{ color: isCompleted ? '#22C55E' : 'rgba(0,0,0,0.3)' }} />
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
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: 'rgba(139,92,246,0.1)' }}
                  >
                    <Check className="w-6 h-6 text-violet-500" />
                  </div>
                  <p className="text-sm font-medium text-foreground/60">모든 알림을 확인했어요</p>
                  <p className="text-[11px] text-foreground/40 mt-1">잘하고 계세요!</p>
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
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: `${eventColor}15` }}
                      >
                        <EventIcon className="w-5 h-5" style={{ color: eventColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[12px] font-semibold text-foreground">{event.title}</span>
                          <span 
                            className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                            style={{ background: `${groupColor}15`, color: groupColor }}
                          >
                            {event.personName}
                          </span>
                        </div>
                        {event.note && (
                          <p className="text-[10px] text-foreground/50 truncate">{event.note}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <span 
                          className="text-[14px] font-bold"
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
            </div>

            {sortedEvents.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-12"
              >
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
                  style={{ background: 'rgba(139,92,246,0.1)' }}
                >
                  <CalendarDays className="w-6 h-6 text-violet-500" />
                </div>
                <p className="text-sm font-medium text-foreground/60">등록된 일정이 없어요</p>
                <p className="text-[11px] text-foreground/40 mt-1">중요한 날을 추가해보세요</p>
              </motion.div>
            )}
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
                      className="w-12 h-12 rounded-2xl flex items-center justify-center"
                      style={{ 
                        background: `linear-gradient(135deg, ${getGroupColor(selectedNotification.groupId)}20 0%, ${getGroupColor(selectedNotification.groupId)}10 100%)`,
                      }}
                    >
                      {(() => {
                        const Icon = iconMap[selectedNotification.icon] || Bell;
                        return <Icon className="w-5 h-5" style={{ color: getGroupColor(selectedNotification.groupId) }} />;
                      })()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span 
                          className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                          style={{ 
                            background: priorityConfig[selectedNotification.priority].bgColor,
                            color: priorityConfig[selectedNotification.priority].color,
                          }}
                        >
                          {priorityConfig[selectedNotification.priority].label}
                        </span>
                        <span 
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                          style={{ 
                            background: `${getGroupColor(selectedNotification.groupId)}15`,
                            color: getGroupColor(selectedNotification.groupId),
                          }}
                        >
                          {getGroupName(selectedNotification.groupId)}
                        </span>
                      </div>
                      <p className="text-[10px] text-foreground/40">{selectedNotification.timestamp}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedNotification(null)}
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.05)' }}
                  >
                    <X className="w-4 h-4 text-foreground/50" />
                  </button>
                </div>

                <p className="text-[13px] text-foreground leading-relaxed mb-4">
                  {selectedNotification.message}
                </p>

                {detailInfo[selectedNotification.id] && (
                  <div className="space-y-2 mb-4">
                    <div 
                      className="p-3 rounded-xl"
                      style={{ background: 'rgba(139,92,246,0.06)' }}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                        <span className="text-[10px] font-semibold text-violet-600">AI 팁</span>
                      </div>
                      <p className="text-[11px] text-foreground/60">{detailInfo[selectedNotification.id].tip}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div 
                        className="p-2.5 rounded-xl text-center"
                        style={{ background: 'rgba(0,0,0,0.03)' }}
                      >
                        <p className="text-[9px] text-foreground/40 mb-0.5">마지막 연락</p>
                        <p className="text-[11px] font-semibold text-foreground/70">{detailInfo[selectedNotification.id].lastContact}</p>
                      </div>
                      <div 
                        className="p-2.5 rounded-xl text-center"
                        style={{ background: 'rgba(0,0,0,0.03)' }}
                      >
                        <p className="text-[9px] text-foreground/40 mb-0.5">관계 점수</p>
                        <p className="text-[11px] font-semibold" style={{ color: getGroupColor(selectedNotification.groupId) }}>
                          {detailInfo[selectedNotification.id].relationScore}%
                        </p>
                      </div>
                      <div 
                        className="p-2.5 rounded-xl text-center"
                        style={{ background: 'rgba(0,0,0,0.03)' }}
                      >
                        <p className="text-[9px] text-foreground/40 mb-0.5">추천 시간</p>
                        <p className="text-[11px] font-semibold text-foreground/70">{detailInfo[selectedNotification.id].suggestedTime}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <motion.button
                    onClick={() => handleComplete(selectedNotification.id)}
                    className="flex-1 py-3 rounded-xl text-[12px] font-semibold flex items-center justify-center gap-2"
                    style={{
                      background: completedIds.has(selectedNotification.id) 
                        ? 'rgba(34,197,94,0.1)' 
                        : 'rgba(0,0,0,0.05)',
                      color: completedIds.has(selectedNotification.id) ? '#22C55E' : 'rgba(0,0,0,0.6)',
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Check className="w-4 h-4" />
                    {completedIds.has(selectedNotification.id) ? '완료됨' : '완료 표시'}
                  </motion.button>
                  <motion.button
                    className="flex-1 py-3 rounded-xl text-[12px] font-semibold text-white flex items-center justify-center gap-2"
                    style={{
                      background: `linear-gradient(135deg, ${getGroupColor(selectedNotification.groupId)} 0%, ${getGroupColor(selectedNotification.groupId)}CC 100%)`,
                      boxShadow: `0 4px 12px ${getGroupColor(selectedNotification.groupId)}40`,
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <MessageSquare className="w-4 h-4" />
                    {selectedNotification.cta}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
