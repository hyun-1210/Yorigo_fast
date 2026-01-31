import { useState, useEffect } from 'react';
import RelationshipHub from '@/components/RelationshipHub';
import NotificationCarousel, { NotificationContext } from '@/components/NotificationCarousel';
import ChatInput from '@/components/ChatInput';
import { NavigationState } from '@/components/MobileLayout';

interface CategorySettings {
  goal: string;
  satisfaction: number;
  importance?: number;
}

interface HomeProps {
  onNavigate: (state: Partial<NavigationState>) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categorySettings, setCategorySettings] = useState<Record<string, CategorySettings>>({});
  const [currentNotification, setCurrentNotification] = useState<NotificationContext | null>(null);

  useEffect(() => {
    // Load selected categories
    const storedCategories = localStorage.getItem('selected_categories');
    if (storedCategories) {
      try {
        const parsed = JSON.parse(storedCategories);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedCategories(parsed);
        }
      } catch (e) {
        // Use default if parsing fails
      }
    }
    
    // Load category settings (goal and satisfaction)
    const storedSettings = localStorage.getItem('category_settings');
    if (storedSettings) {
      try {
        const parsed = JSON.parse(storedSettings);
        if (parsed && typeof parsed === 'object') {
          setCategorySettings(parsed);
        }
      } catch (e) {
        // Use default if parsing fails
      }
    }
  }, []);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0">
        <RelationshipHub 
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
          selectedCategories={selectedCategories}
          categorySettings={categorySettings}
        />
      </div>

      <div className="shrink-0">
        <NotificationCarousel 
          filterGroupId={selectedGroup} 
          onViewAll={() => onNavigate({ tab: 'alerts', alertsSubTab: 'notifications' })}
          onNotificationChange={setCurrentNotification}
        />
      </div>

      <div className="shrink-0 px-4 pb-3">
        <ChatInput 
          onNavigateToCoach={() => onNavigate({ tab: 'coach' })} 
          notificationContext={currentNotification}
        />
      </div>
    </div>
  );
}
