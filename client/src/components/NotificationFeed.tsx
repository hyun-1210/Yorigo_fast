import { motion } from 'framer-motion';
import { notifications, relationshipGroups } from '@/lib/data';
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
    <div className="px-5 py-4">
      <motion.div 
        className="flex items-center justify-between mb-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-semibold text-foreground">알림</h2>
          <span className="text-[13px] text-foreground/40 font-medium">
            {filteredNotifications.length}
          </span>
        </div>
        {filterGroupId && (
          <motion.div 
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ 
              background: `${getGroupColor(filterGroupId)}15`,
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <span 
              className="w-1.5 h-1.5 rounded-full" 
              style={{ background: getGroupColor(filterGroupId) }}
            />
            <span 
              className="text-[11px] font-medium"
              style={{ color: getGroupColor(filterGroupId) }}
            >
              {getGroupName(filterGroupId)}
            </span>
          </motion.div>
        )}
      </motion.div>

      <div className="space-y-2">
        {filteredNotifications.length === 0 ? (
          <motion.div 
            className="flex flex-col items-center justify-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <MessageSquare className="w-5 h-5 text-foreground/30" />
            </div>
            <p className="text-[13px] text-foreground/40 font-medium">
              알림이 없습니다
            </p>
          </motion.div>
        ) : (
          filteredNotifications.map((notification, index) => {
            const groupColor = getGroupColor(notification.groupId);
            const isHigh = notification.priority === 'high';
            
            return (
              <motion.button
                key={notification.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04, duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="w-full group"
                data-testid={`notification-${notification.id}`}
              >
                <div 
                  className="relative flex items-center gap-3 p-3 rounded-2xl overflow-hidden transition-all duration-200 group-hover:scale-[1.01] group-active:scale-[0.99]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    style={{
                      background: `linear-gradient(135deg, ${groupColor}12 0%, ${groupColor}05 100%)`,
                    }}
                  />
                  
                  {isHigh && (
                    <motion.div 
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-8 rounded-full"
                      style={{ background: groupColor }}
                      layoutId={`priority-${notification.id}`}
                    />
                  )}
                  
                  <div 
                    className="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                    style={{ 
                      background: `linear-gradient(135deg, ${groupColor}25 0%, ${groupColor}10 100%)`,
                      color: groupColor,
                    }}
                  >
                    {getNotificationIcon(notification.icon)}
                  </div>
                  
                  <div className="relative flex-1 min-w-0 text-left">
                    <p className="text-[13px] text-foreground/90 leading-snug line-clamp-1 font-medium">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span 
                        className="text-[11px] font-semibold"
                        style={{ color: groupColor }}
                      >
                        {notification.cta}
                      </span>
                      <span className="text-[11px] text-foreground/30">
                        {notification.timestamp}
                      </span>
                    </div>
                  </div>
                  
                  <motion.div 
                    className="relative w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                    style={{ 
                      background: 'rgba(255,255,255,0.05)',
                    }}
                    whileHover={{ x: 2 }}
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-foreground/40" />
                  </motion.div>
                </div>
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
}
