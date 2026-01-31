import { useState } from 'react';
import RelationshipHub from '@/components/RelationshipHub';
import NotificationCarousel from '@/components/NotificationCarousel';
import ChatInput from '@/components/ChatInput';
import { TabType } from '@/components/MobileLayout';

interface HomeProps {
  onNavigate: (tab: TabType) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0">
        <RelationshipHub 
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
        />
      </div>

      <div className="shrink-0">
        <NotificationCarousel 
          filterGroupId={selectedGroup} 
          onViewAll={() => onNavigate('alerts')}
        />
      </div>

      <div className="shrink-0 px-4 pb-3">
        <ChatInput onNavigateToCoach={() => onNavigate('coach')} />
      </div>
    </div>
  );
}
