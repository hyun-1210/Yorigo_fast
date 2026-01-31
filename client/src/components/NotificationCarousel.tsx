import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { notifications as staticNotifications, relationshipGroups as staticGroups, Notification, RelationshipGroup } from '@/lib/data';
import { ChevronRight, Mail, Heart, BookOpen, BarChart3, Gift, MessageSquare, Phone, Users, Target, Compass, Send, Calendar, Briefcase, Clock, MessageCircle, Reply, AlertTriangle, AlertCircle, TrendingDown, Cake, HelpCircle, Sunset, Moon, Sun, Trophy, Award, Star, Zap } from 'lucide-react';

export interface NotificationContext {
  message: string;
  cta: string;
  groupName?: string;
}

interface NotificationCarouselProps {
  filterGroupId: string | null;
  onViewAll?: () => void;
  onNotificationChange?: (context: NotificationContext | null) => void;
  notifications?: Notification[];
  groups?: RelationshipGroup[];
}

const iconMap: Record<string, any> = {
  'mail': Mail,
  'heart': Heart,
  'book-open': BookOpen,
  'bar-chart': BarChart3,
  'gift': Gift,
  'phone': Phone,
  'users': Users,
  'target': Target,
  'compass': Compass,
  'send': Send,
  'calendar': Calendar,
  'briefcase': Briefcase,
  'clock': Clock,
  'message-circle': MessageCircle,
  'reply': Reply,
  'alert-triangle': AlertTriangle,
  'alert-circle': AlertCircle,
  'trending-down': TrendingDown,
  'cake': Cake,
  'help-circle': HelpCircle,
  'sunset': Sunset,
  'moon': Moon,
  'sun': Sun,
  'trophy': Trophy,
  'award': Award,
  'star': Star,
  'zap': Zap,
};

const getNotificationIcon = (iconType: string) => {
  const iconClass = "w-4 h-4";
  const Icon = iconMap[iconType] || MessageSquare;
  return <Icon className={iconClass} />;
};

export default function NotificationCarousel({ filterGroupId, onViewAll, onNotificationChange, notifications: apiNotifications, groups: apiGroups }: NotificationCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const allNotifications = (apiNotifications && apiNotifications.length > 0) ? apiNotifications : staticNotifications;
  const allGroups = (apiGroups && apiGroups.length > 0) ? apiGroups : staticGroups;

  const filteredNotifications = filterGroupId
    ? allNotifications.filter(n => n.groupId === filterGroupId)
    : allNotifications;

  const getGroupColor = (groupId: string) => {
    return allGroups.find(g => g.id === groupId)?.color || 'hsl(var(--primary))';
  };

  const getGroupName = (groupId: string) => {
    return allGroups.find(g => g.id === groupId)?.name;
  };

  useEffect(() => {
    if (filteredNotifications.length === 0) {
      onNotificationChange?.(null);
      return;
    }
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % filteredNotifications.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [filteredNotifications.length]);

  // Notify parent when current notification changes
  useEffect(() => {
    if (filteredNotifications.length > 0) {
      const notif = filteredNotifications[currentIndex];
      onNotificationChange?.({
        message: notif.message,
        cta: notif.cta,
        groupName: getGroupName(notif.groupId),
      });
    }
  }, [currentIndex, filteredNotifications]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [filterGroupId]);

  if (filteredNotifications.length === 0) {
    return (
      <div className="px-5 py-3">
        <div 
          className="flex items-center justify-center py-4 rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <p className="text-[13px] text-foreground/40">알림이 없습니다</p>
        </div>
      </div>
    );
  }

  const currentNotification = filteredNotifications[currentIndex];
  const groupColor = getGroupColor(currentNotification.groupId);

  return (
    <div className="px-5 py-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] text-foreground/50 font-medium">알림</span>
        <div className="flex gap-1">
          {filteredNotifications.map((_, idx) => (
            <motion.div
              key={idx}
              className="w-1 h-1 rounded-full cursor-pointer"
              style={{
                background: idx === currentIndex 
                  ? 'rgba(255,255,255,0.7)' 
                  : 'rgba(255,255,255,0.2)',
              }}
              animate={{ scale: idx === currentIndex ? 1.3 : 1 }}
              onClick={() => setCurrentIndex(idx)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.button
          key={currentNotification.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="w-full group"
          onClick={onViewAll}
          data-testid={`notification-${currentNotification.id}`}
        >
          <div 
            className="relative flex items-center gap-3 p-3.5 rounded-2xl overflow-hidden transition-all duration-200 group-hover:scale-[1.01] group-active:scale-[0.99]"
            style={{
              background: `linear-gradient(135deg, ${groupColor}12 0%, ${groupColor}05 100%)`,
              border: `1px solid ${groupColor}20`,
            }}
          >
            <div 
              className="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ 
                background: `linear-gradient(135deg, ${groupColor}30 0%, ${groupColor}15 100%)`,
                color: groupColor,
              }}
            >
              {getNotificationIcon(currentNotification.icon)}
            </div>
            
            <div className="flex-1 min-w-0 text-left">
              <p className="text-[13px] text-foreground/90 leading-snug line-clamp-1 font-medium">
                {currentNotification.message}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span 
                  className="text-[11px] font-semibold"
                  style={{ color: groupColor }}
                >
                  {currentNotification.cta}
                </span>
                <span className="text-[11px] text-foreground/30">
                  {currentNotification.timestamp}
                </span>
              </div>
            </div>
            
            <motion.div 
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ background: `${groupColor}15` }}
              whileHover={{ x: 2 }}
            >
              <ChevronRight className="w-3.5 h-3.5" style={{ color: groupColor }} />
            </motion.div>
          </div>
        </motion.button>
      </AnimatePresence>
    </div>
  );
}
