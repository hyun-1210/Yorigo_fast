import { motion } from 'framer-motion';
import { notifications, relationshipGroups } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, Mail, Heart, BookOpen, BarChart3, Gift, MessageSquare } from 'lucide-react';

interface NotificationFeedProps {
  filterGroupId: string | null;
}

const getNotificationIcon = (iconType: string) => {
  const iconClass = "w-4 h-4";
  switch (iconType) {
    case 'mail':
      return <Mail className={iconClass} />;
    case 'heart':
      return <Heart className={iconClass} />;
    case 'book-open':
      return <BookOpen className={iconClass} />;
    case 'bar-chart':
      return <BarChart3 className={iconClass} />;
    case 'gift':
      return <Gift className={iconClass} />;
    default:
      return <MessageSquare className={iconClass} />;
  }
};

export default function NotificationFeed({ filterGroupId }: NotificationFeedProps) {
  const filteredNotifications = filterGroupId
    ? notifications.filter(n => n.groupId === filterGroupId)
    : notifications;

  const getGroupColor = (groupId: string) => {
    return relationshipGroups.find(g => g.id === groupId)?.color || 'hsl(var(--primary))';
  };

  const getGroupName = (groupId: string) => {
    return relationshipGroups.find(g => g.id === groupId)?.name || '';
  };

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-foreground">알림</h2>
        {filterGroupId && (
          <Badge variant="secondary" className="gap-1 text-xs">
            <span 
              className="w-1.5 h-1.5 rounded-full" 
              style={{ background: getGroupColor(filterGroupId) }}
            />
            {getGroupName(filterGroupId)}
          </Badge>
        )}
      </div>

      <div className="space-y-2">
        {filteredNotifications.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-4">
            이 그룹에 대한 알림이 없습니다.
          </div>
        ) : (
          filteredNotifications.map((notification, index) => {
            const groupColor = getGroupColor(notification.groupId);
            const isHigh = notification.priority === 'high';
            
            return (
              <motion.button
                key={notification.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="w-full group"
                data-testid={`notification-${notification.id}`}
              >
                <div 
                  className="relative flex items-center gap-3 p-3 rounded-xl overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: `linear-gradient(135deg, ${groupColor}15 0%, ${groupColor}05 100%)`,
                  }}
                >
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    style={{
                      background: `linear-gradient(135deg, ${groupColor}25 0%, ${groupColor}10 100%)`,
                    }}
                  />
                  
                  {isHigh && (
                    <div 
                      className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
                      style={{ 
                        background: `linear-gradient(180deg, ${groupColor} 0%, ${groupColor}80 100%)` 
                      }}
                    />
                  )}
                  
                  <div 
                    className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{ 
                      background: `linear-gradient(135deg, ${groupColor}40 0%, ${groupColor}20 100%)`,
                      color: groupColor,
                      boxShadow: `0 2px 8px ${groupColor}30`
                    }}
                  >
                    {getNotificationIcon(notification.icon)}
                  </div>
                  
                  <div className="relative flex-1 min-w-0 text-left">
                    <p className="text-sm text-foreground leading-snug line-clamp-1 font-medium">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span 
                        className="text-xs font-medium"
                        style={{ color: groupColor }}
                      >
                        {notification.cta}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {notification.timestamp}
                      </span>
                    </div>
                  </div>
                  
                  <div 
                    className="relative w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5"
                    style={{ 
                      background: `${groupColor}20`,
                      color: groupColor
                    }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
}
