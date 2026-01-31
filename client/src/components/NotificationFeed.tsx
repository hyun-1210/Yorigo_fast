import { motion } from 'framer-motion';
import { notifications, relationshipGroups } from '@/lib/data';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Calendar, Lightbulb, Clock, Mail, Heart, BookOpen, BarChart3, Gift } from 'lucide-react';

interface NotificationFeedProps {
  filterGroupId: string | null;
}

const getCtaIcon = (action: string) => {
  switch (action) {
    case 'generate_message':
      return <MessageSquare className="w-3.5 h-3.5" />;
    case 'schedule':
      return <Calendar className="w-3.5 h-3.5" />;
    case 'view_recommendation':
      return <Lightbulb className="w-3.5 h-3.5" />;
    default:
      return null;
  }
};

const getNotificationIcon = (iconType: string) => {
  switch (iconType) {
    case 'mail':
      return <Mail className="w-5 h-5" />;
    case 'heart':
      return <Heart className="w-5 h-5" />;
    case 'book-open':
      return <BookOpen className="w-5 h-5" />;
    case 'bar-chart':
      return <BarChart3 className="w-5 h-5" />;
    case 'gift':
      return <Gift className="w-5 h-5" />;
    default:
      return <MessageSquare className="w-5 h-5" />;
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
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">알림</h2>
        {filterGroupId && (
          <Badge variant="secondary" className="gap-1">
            <span 
              className="w-2 h-2 rounded-full" 
              style={{ background: getGroupColor(filterGroupId) }}
            />
            {getGroupName(filterGroupId)} 필터
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              이 그룹에 대한 알림이 없습니다.
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification, index) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card 
                className="overflow-hidden hover-elevate"
                data-testid={`notification-${notification.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {notification.priority === 'high' && (
                      <div 
                        className="w-1 h-full absolute left-0 top-0 bottom-0 rounded-l-md"
                        style={{ background: getGroupColor(notification.groupId) }}
                      />
                    )}
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{ 
                        background: `${getGroupColor(notification.groupId)}20`,
                        color: getGroupColor(notification.groupId)
                      }}
                    >
                      {getNotificationIcon(notification.icon)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground leading-relaxed mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="w-3.5 h-3.5" />
                          {notification.timestamp}
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            className="text-xs h-7 px-2"
                            data-testid={`button-later-${notification.id}`}
                          >
                            나중에
                          </Button>
                          <Button 
                            size="sm" 
                            className="text-xs h-7 px-3 gap-1.5"
                            data-testid={`button-cta-${notification.id}`}
                          >
                            {getCtaIcon(notification.ctaAction)}
                            {notification.cta}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
