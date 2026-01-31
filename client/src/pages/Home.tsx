import { useState, useEffect } from 'react';
import RelationshipHub from '@/components/RelationshipHub';
import NotificationCarousel, { NotificationContext } from '@/components/NotificationCarousel';
import ChatInput from '@/components/ChatInput';
import { NavigationState } from '@/components/MobileLayout';
import { useRelationships, useNotifications, useSeedDemoData } from '@/hooks/useRelationships';
import { useProfile } from '@/hooks/useProfile';
import { RelationshipGroup, Notification } from '@/lib/data';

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
  const [currentNotification, setCurrentNotification] = useState<NotificationContext | null>(null);
  
  const { data: profile } = useProfile();
  const { data: apiGroups, isLoading: groupsLoading } = useRelationships();
  const { data: apiNotifications } = useNotifications();
  const seedMutation = useSeedDemoData();
  
  // Get onboarding settings from profile
  const onboardingData = profile?.onboardingData as { selectedCategories?: string[]; categorySettings?: Record<string, CategorySettings> } | null;
  const selectedCategories = onboardingData?.selectedCategories ?? [];
  const categorySettings = onboardingData?.categorySettings ?? {};
  
  // Seed demo data if authenticated but no groups exist
  useEffect(() => {
    // Only seed if API returned empty array (not null which means unauthenticated)
    if (!groupsLoading && apiGroups !== null && apiGroups !== undefined && apiGroups.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [groupsLoading, apiGroups, seedMutation.isPending]);


  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0">
        <RelationshipHub 
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
          selectedCategories={selectedCategories}
          categorySettings={categorySettings}
          groups={(apiGroups ?? undefined) as RelationshipGroup[] | undefined}
        />
      </div>

      <div className="shrink-0">
        <NotificationCarousel 
          filterGroupId={selectedGroup} 
          onViewAll={() => onNavigate({ tab: 'alerts', alertsSubTab: 'notifications' })}
          onNotificationChange={setCurrentNotification}
          notifications={(apiNotifications ?? undefined) as Notification[] | undefined}
          groups={(apiGroups ?? undefined) as RelationshipGroup[] | undefined}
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
