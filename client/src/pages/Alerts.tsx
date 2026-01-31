import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Mail, Heart, BookOpen, BarChart3, Gift, Check, ChevronRight, AlertTriangle, Clock, Sparkles } from 'lucide-react';
import { notifications, relationshipGroups } from '@/lib/data';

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
  low: { color: '#3B82F6', bgColor: 'rgba(59,130,246,0.15)', label: '참고', icon: Bell },
};

export default function Alerts() {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const handleComplete = (id: string) => {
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

            return (
              <motion.div
                key={notification.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -100, scale: 0.9 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="mb-3"
              >
                <motion.div 
                  className={`relative p-4 rounded-2xl overflow-hidden transition-all ${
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

                  <div className="relative flex items-start gap-3">
                    <motion.div 
                      className="p-2.5 rounded-xl shrink-0"
                      style={{ 
                        background: `linear-gradient(135deg, ${groupColor}20 0%, ${groupColor}08 100%)`,
                        boxShadow: `0 2px 8px ${groupColor}15`,
                      }}
                      whileHover={{ scale: 1.05, rotate: 5 }}
                    >
                      <Icon className="w-4.5 h-4.5" style={{ color: groupColor }} />
                    </motion.div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span 
                          className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                          style={{ 
                            background: priority.bgColor,
                            color: priority.color,
                          }}
                        >
                          {priority.label}
                        </span>
                        <span className="text-[10px] text-foreground/35 font-medium">{notification.timestamp}</span>
                      </div>
                      
                      <p className={`text-[13px] leading-relaxed font-medium ${
                        isCompleted ? 'line-through text-foreground/40' : 'text-foreground/80'
                      }`}>
                        {notification.message}
                      </p>
                      
                      {!isCompleted && (
                        <motion.div 
                          className="flex items-center gap-2 mt-3"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          <motion.button
                            onClick={() => handleComplete(notification.id)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all"
                            style={{ 
                              background: `linear-gradient(135deg, ${groupColor} 0%, ${groupColor}dd 100%)`,
                              boxShadow: `0 4px 12px ${groupColor}40`,
                            }}
                            whileHover={{ scale: 1.02, boxShadow: `0 6px 16px ${groupColor}50` }}
                            whileTap={{ scale: 0.98 }}
                            data-testid={`cta-${notification.id}`}
                          >
                            <Sparkles className="w-3 h-3" />
                            {notification.cta}
                            <ChevronRight className="w-3 h-3" />
                          </motion.button>
                          
                          <motion.button
                            onClick={() => handleComplete(notification.id)}
                            className="p-2 rounded-xl transition-all"
                            style={{
                              background: 'linear-gradient(135deg, rgba(0,0,0,0.04) 0%, rgba(0,0,0,0.02) 100%)',
                              border: '1px solid rgba(0,0,0,0.06)',
                            }}
                            whileHover={{ scale: 1.1, background: 'rgba(34,197,94,0.1)' }}
                            whileTap={{ scale: 0.95 }}
                            data-testid={`complete-${notification.id}`}
                          >
                            <Check className="w-4 h-4 text-foreground/40" />
                          </motion.button>
                        </motion.div>
                      )}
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
    </div>
  );
}
