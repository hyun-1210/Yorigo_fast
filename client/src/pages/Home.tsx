import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import HeroSection from '@/components/HeroSection';
import RelationshipHub from '@/components/RelationshipHub';
import NotificationFeed from '@/components/NotificationFeed';
import CoachChat from '@/components/CoachChat';

export default function Home() {
  const hubRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const scrollToHub = () => {
    hubRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToNotifications = () => {
    notificationsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-full">
      <HeroSection 
        onScrollToHub={scrollToHub}
        onScrollToNotifications={scrollToNotifications}
      />
      
      <div ref={hubRef}>
        <RelationshipHub 
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
        />
      </div>

      <motion.div 
        className="mx-5 my-3 h-px"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
      />
      
      <div ref={notificationsRef}>
        <NotificationFeed filterGroupId={selectedGroup} />
      </div>
      
      <CoachChat />

      <motion.div 
        className="px-5 py-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <p className="text-[11px] text-foreground/30 font-medium">
          관계 코치가 당신의 소중한 관계를 함께 관리합니다
        </p>
      </motion.div>
    </div>
  );
}
