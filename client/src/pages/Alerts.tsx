import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Mail, Heart, BookOpen, BarChart3, Gift, Check, ChevronRight, AlertTriangle, Clock, Sparkles, X, Calendar, MessageSquare, TrendingUp, User, CalendarDays } from 'lucide-react';
import { notifications, relationshipGroups } from '@/lib/data';
import type { Notification } from '@/lib/data';

const dDayEvents = [
  { id: 'd1', title: '여자친구 500일', dDay: 3, groupId: 'lover', icon: Heart },
  { id: 'd2', title: '장모님 생신', dDay: 4, groupId: 'family', icon: Gift },
  { id: 'd3', title: '김패캠 선배 점심약속', dDay: 7, groupId: 'mentor', icon: Calendar },
  { id: 'd4', title: '민수 생일', dDay: 12, groupId: 'friend', icon: Gift },
  { id: 'd5', title: '아빠 환갑', dDay: 25, groupId: 'family', icon: Sparkles },
  { id: 'd6', title: '팀 회식', dDay: 30, groupId: 'work', icon: Calendar },
];

const iconMap: Record<string, any> = {
  'mail': Mail,
  'heart': Heart,
  'book-open': BookOpen,
  'bar-chart': BarChart3,
  'gift': Gift,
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

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 pt-3 pb-4 shrink-0">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-4 relative overflow-hidden"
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
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                  boxShadow: '0 4px 16px rgba(139,92,246,0.4)',
                }}
              >
                <Bell className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">알림</h1>
                <p className="text-xs text-foreground/50">놓치기 쉬운 관계를 챙겨드려요</p>
              </div>
            </div>
            <motion.div
              className="flex flex-col items-end"
              animate={{ scale: pendingCount > 0 ? [1, 1.05, 1] : 1 }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span 
                className="text-2xl font-bold"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {pendingCount}
              </span>
              <span className="text-[10px] text-foreground/40 font-medium">대기중</span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <div className="px-5 pb-3 shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className="w-4 h-4 text-foreground/50" />
          <span className="text-xs font-semibold text-foreground/60">다가오는 일정</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide">
          {dDayEvents.slice(0, 5).map((event, index) => {
            const groupColor = getGroupColor(event.groupId);
            const EventIcon = event.icon;
            const isUrgent = event.dDay <= 3;
            
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="shrink-0 relative overflow-hidden"
                style={{
                  background: isUrgent 
                    ? `linear-gradient(135deg, ${groupColor}15 0%, ${groupColor}08 100%)`
                    : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                  backdropFilter: 'blur(10px)',
                  border: isUrgent ? `1px solid ${groupColor}30` : '1px solid rgba(255,255,255,0.6)',
                  borderRadius: '14px',
                  padding: '10px 12px',
                  minWidth: '110px',
                }}
                data-testid={`dday-${event.id}`}
              >
                <div className="flex items-center gap-1.5 mb-1.5">
                  <div 
                    className="w-5 h-5 rounded-md flex items-center justify-center"
                    style={{ background: `${groupColor}20` }}
                  >
                    <EventIcon className="w-3 h-3" style={{ color: groupColor }} />
                  </div>
                  <span 
                    className="text-sm font-bold"
                    style={{ 
                      color: isUrgent ? groupColor : '#6366F1',
                    }}
                  >
                    D-{event.dDay}
                  </span>
                </div>
                <p className="text-[10px] text-foreground/60 font-medium leading-tight truncate">
                  {event.title}
                </p>
                {isUrgent && (
                  <div 
                    className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ background: groupColor }}
                  />
                )}
              </motion.div>
            );
          })}
        </div>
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
          {(['all', 'pending', 'completed'] as const).map(f => (
            <motion.button
              key={f}
              onClick={() => setFilter(f)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all relative"
              style={{
                color: filter === f ? '#fff' : 'rgba(0,0,0,0.5)',
              }}
              data-testid={`filter-${f}`}
            >
              {filter === f && (
                <motion.div
                  layoutId="activeFilter"
                  className="absolute inset-0 rounded-lg"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                    boxShadow: '0 2px 8px rgba(139,92,246,0.4)',
                  }}
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span className="relative z-10">
                {f === 'all' ? '전체' : f === 'pending' ? '대기중' : '완료'}
              </span>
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
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="mb-2"
              >
                <motion.div 
                  className={`relative p-3 rounded-xl overflow-hidden transition-all cursor-pointer ${
                    isCompleted ? 'opacity-50' : ''
                  }`}
                  style={{
                    background: isCompleted 
                      ? 'linear-gradient(135deg, rgba(200,200,200,0.3) 0%, rgba(200,200,200,0.15) 100%)'
                      : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: isCompleted 
                      ? 'none'
                      : `0 4px 20px ${groupColor}15, 0 2px 8px rgba(0,0,0,0.04)`,
                    border: isCompleted 
                      ? '1px solid rgba(200,200,200,0.3)'
                      : `1px solid ${groupColor}25`,
                  }}
                  whileHover={!isCompleted ? { scale: 1.01, y: -2 } : {}}
                  whileTap={!isCompleted ? { scale: 0.99 } : {}}
                  onClick={() => setSelectedNotification(notification)}
                  data-testid={`alert-card-${notification.id}`}
                >
                  {!isCompleted && (
                    <div 
                      className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
                      style={{ background: groupColor }}
                    />
                  )}
                  
                  <div 
                    className="absolute top-0 right-0 w-32 h-32 opacity-20 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at top right, ${groupColor}40 0%, transparent 70%)`,
                    }}
                  />

                  <div className="relative">
                    <div className="flex items-start gap-2.5">
                      <motion.div 
                        className="p-1.5 rounded-lg shrink-0 mt-0.5"
                        style={{ 
                          background: `linear-gradient(135deg, ${groupColor}20 0%, ${groupColor}08 100%)`,
                        }}
                      >
                        <Icon className="w-3.5 h-3.5" style={{ color: groupColor }} />
                      </motion.div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span 
                            className="text-[8px] px-1.5 py-0.5 rounded-full font-semibold"
                            style={{ background: priority.bgColor, color: priority.color }}
                          >
                            {priority.label}
                          </span>
                          <span 
                            className="text-[8px] px-1.5 py-0.5 rounded-full font-medium"
                            style={{ background: `${groupColor}15`, color: groupColor }}
                          >
                            {detail.relationScore}%
                          </span>
                          <span className="text-[8px] text-foreground/35">{detail.lastContact}</span>
                        </div>
                        
                        <p className={`text-[11px] leading-snug ${
                          isCompleted ? 'line-through text-foreground/40' : 'text-foreground/70'
                        }`}>
                          {notification.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {!isCompleted && (
                          <motion.button
                            onClick={(e) => { e.stopPropagation(); }}
                            className="px-2 py-1 rounded-md text-[8px] font-semibold text-white"
                            style={{ 
                              background: `linear-gradient(135deg, ${groupColor} 0%, ${groupColor}cc 100%)`,
                            }}
                            whileTap={{ scale: 0.95 }}
                            data-testid={`cta-${notification.id}`}
                          >
                            {notification.cta}
                          </motion.button>
                        )}
                        <motion.button
                          onClick={(e) => handleComplete(notification.id, e)}
                          className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                          style={{ 
                            background: isCompleted ? 'rgba(34,197,94,0.15)' : 'rgba(0,0,0,0.05)' 
                          }}
                          whileTap={{ scale: 0.9 }}
                          data-testid={`complete-${notification.id}`}
                        >
                          <Check className={`w-3 h-3 ${isCompleted ? 'text-green-600' : 'text-foreground/50'}`} />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredNotifications.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <motion.div 
              className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4"
              style={{
                background: 'linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(34,197,94,0.05) 100%)',
                boxShadow: '0 8px 32px rgba(34,197,94,0.15)',
              }}
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 5, 0, -5, 0],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Check className="w-10 h-10 text-green-500" />
            </motion.div>
            <p className="text-base font-semibold text-foreground">모든 알림을 확인했어요</p>
            <p className="text-sm text-foreground/50 mt-1">관계 관리를 잘 하고 있어요!</p>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {selectedNotification && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center"
            style={{ background: 'rgba(0,0,0,0.4)' }}
            onClick={() => setSelectedNotification(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-h-[80%] rounded-t-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)',
                backdropFilter: 'blur(40px)',
                WebkitBackdropFilter: 'blur(40px)',
              }}
              onClick={(e) => e.stopPropagation()}
              data-testid="alert-detail-modal"
            >
              {(() => {
                const groupColor = getGroupColor(selectedNotification.groupId);
                const groupName = getGroupName(selectedNotification.groupId);
                const Icon = iconMap[selectedNotification.icon] || Bell;
                const priority = priorityConfig[selectedNotification.priority];
                const PriorityIcon = priority.icon;
                const detail = detailInfo[selectedNotification.id] || { tip: '관계를 소중히 여기세요', lastContact: '최근', relationScore: 70, suggestedTime: '가능한 빨리' };
                const isCompleted = completedIds.has(selectedNotification.id);

                return (
                  <>
                    <div 
                      className="h-1.5 w-12 rounded-full mx-auto mt-3 mb-2"
                      style={{ background: 'rgba(0,0,0,0.15)' }}
                    />
                    
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-12 h-12 rounded-2xl flex items-center justify-center"
                            style={{
                              background: `linear-gradient(135deg, ${groupColor} 0%, ${groupColor}cc 100%)`,
                              boxShadow: `0 4px 16px ${groupColor}40`,
                            }}
                          >
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span 
                                className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                                style={{ background: priority.bgColor, color: priority.color }}
                              >
                                {priority.label}
                              </span>
                              <span 
                                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                                style={{ background: `${groupColor}15`, color: groupColor }}
                              >
                                {groupName}
                              </span>
                            </div>
                            <p className="text-xs text-foreground/40 mt-1">{selectedNotification.timestamp}</p>
                          </div>
                        </div>
                        <motion.button
                          onClick={() => setSelectedNotification(null)}
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ background: 'rgba(0,0,0,0.05)' }}
                          whileTap={{ scale: 0.9 }}
                          data-testid="close-detail-modal"
                        >
                          <X className="w-4 h-4 text-foreground/50" />
                        </motion.button>
                      </div>

                      <p className="text-[15px] leading-relaxed text-foreground/80 mb-5">
                        {selectedNotification.message}
                      </p>

                      <div className="grid grid-cols-2 gap-3 mb-5">
                        <div 
                          className="p-3 rounded-xl"
                          style={{
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.5) 100%)',
                            border: '1px solid rgba(0,0,0,0.06)',
                          }}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <Calendar className="w-3.5 h-3.5 text-foreground/40" />
                            <span className="text-[10px] text-foreground/40 font-medium">마지막 연락</span>
                          </div>
                          <p className="text-sm font-semibold text-foreground/70">{detail.lastContact}</p>
                        </div>
                        <div 
                          className="p-3 rounded-xl"
                          style={{
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.5) 100%)',
                            border: '1px solid rgba(0,0,0,0.06)',
                          }}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-foreground/40" />
                            <span className="text-[10px] text-foreground/40 font-medium">관계 점수</span>
                          </div>
                          <p className="text-sm font-semibold" style={{ color: groupColor }}>{detail.relationScore}%</p>
                        </div>
                        <div 
                          className="p-3 rounded-xl"
                          style={{
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.5) 100%)',
                            border: '1px solid rgba(0,0,0,0.06)',
                          }}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <Clock className="w-3.5 h-3.5 text-foreground/40" />
                            <span className="text-[10px] text-foreground/40 font-medium">추천 시간</span>
                          </div>
                          <p className="text-sm font-semibold text-foreground/70">{detail.suggestedTime}</p>
                        </div>
                        <div 
                          className="p-3 rounded-xl"
                          style={{
                            background: `linear-gradient(135deg, ${groupColor}10 0%, ${groupColor}05 100%)`,
                            border: `1px solid ${groupColor}15`,
                          }}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <Sparkles className="w-3.5 h-3.5" style={{ color: groupColor }} />
                            <span className="text-[10px] font-medium" style={{ color: `${groupColor}99` }}>AI 팁</span>
                          </div>
                          <p className="text-[11px] leading-snug font-medium" style={{ color: groupColor }}>{detail.tip}</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <motion.button
                          onClick={() => handleComplete(selectedNotification.id)}
                          className="flex-1 py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                          style={{
                            background: isCompleted 
                              ? 'rgba(0,0,0,0.05)' 
                              : `linear-gradient(135deg, ${groupColor} 0%, ${groupColor}cc 100%)`,
                            color: isCompleted ? 'rgba(0,0,0,0.5)' : '#fff',
                            boxShadow: isCompleted ? 'none' : `0 4px 16px ${groupColor}40`,
                          }}
                          whileTap={{ scale: 0.98 }}
                          data-testid="detail-cta-button"
                        >
                          {isCompleted ? (
                            <>
                              <Check className="w-4 h-4" />
                              완료됨
                            </>
                          ) : (
                            <>
                              {selectedNotification.cta}
                              <ChevronRight className="w-4 h-4" />
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
