import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Mail, Heart, BookOpen, BarChart3, Gift, Check, ChevronRight, AlertTriangle, Clock } from 'lucide-react';
import { notifications, relationshipGroups } from '@/lib/data';

const iconMap: Record<string, any> = {
  'mail': Mail,
  'heart': Heart,
  'book-open': BookOpen,
  'bar-chart': BarChart3,
  'gift': Gift,
};

const priorityConfig = {
  high: { color: 'bg-red-500', label: '긴급', icon: AlertTriangle },
  medium: { color: 'bg-amber-500', label: '중요', icon: Clock },
  low: { color: 'bg-blue-500', label: '참고', icon: Bell },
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

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground">알림</h1>
            <p className="text-xs text-foreground/50 mt-0.5">놓치기 쉬운 관계를 챙겨드려요</p>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-full p-1">
            <span className="text-xs font-medium text-foreground/70 px-2">
              {notifications.length - completedIds.size}개 대기
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-3 shrink-0">
        <div className="flex gap-2">
          {(['all', 'pending', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                filter === f 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground'
              }`}
              data-testid={`filter-${f}`}
            >
              {f === 'all' ? '전체' : f === 'pending' ? '대기중' : '완료'}
            </button>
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
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className="mb-3"
              >
                <div 
                  className={`p-4 rounded-xl border transition-all ${
                    isCompleted 
                      ? 'bg-muted/50 border-border/30 opacity-60' 
                      : 'bg-card/80 backdrop-blur-sm border-border/50'
                  }`}
                  style={{
                    borderLeftWidth: '3px',
                    borderLeftColor: isCompleted ? 'transparent' : groupColor,
                  }}
                  data-testid={`alert-card-${notification.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div 
                      className="p-2 rounded-full shrink-0"
                      style={{ backgroundColor: `${groupColor}20` }}
                    >
                      <Icon className="w-4 h-4" style={{ color: groupColor }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span 
                          className={`text-[10px] px-1.5 py-0.5 rounded-full text-white ${priority.color}`}
                        >
                          {priority.label}
                        </span>
                        <span className="text-[10px] text-foreground/40">{notification.timestamp}</span>
                      </div>
                      <p className={`text-sm leading-relaxed ${isCompleted ? 'line-through text-foreground/50' : 'text-foreground'}`}>
                        {notification.message}
                      </p>
                      {!isCompleted && (
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            onClick={() => handleComplete(notification.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white transition-all"
                            style={{ backgroundColor: groupColor }}
                            data-testid={`cta-${notification.id}`}
                          >
                            {notification.cta}
                            <ChevronRight className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleComplete(notification.id)}
                            className="p-1.5 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                            data-testid={`complete-${notification.id}`}
                          >
                            <Check className="w-3.5 h-3.5 text-foreground/50" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredNotifications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-sm font-medium text-foreground">모든 알림을 확인했어요</p>
            <p className="text-xs text-foreground/50 mt-1">관계 관리를 잘 하고 있어요!</p>
          </div>
        )}
      </div>
    </div>
  );
}
