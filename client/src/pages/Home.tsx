import { useRef, useState } from 'react';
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
    <div className="min-h-full pb-4">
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
      
      <div ref={notificationsRef}>
        <NotificationFeed filterGroupId={selectedGroup} />
      </div>
      
      <CoachChat />

      <div className="px-4 py-6 text-center">
        <p className="text-xs text-muted-foreground">
          관계 코치가 당신의 소중한 관계를 함께 관리합니다
        </p>
      </div>
    </div>
  );
}
