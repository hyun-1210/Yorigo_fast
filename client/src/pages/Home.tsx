import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import RelationshipHub from '@/components/RelationshipHub';
import NotificationCarousel, { NotificationContext } from '@/components/NotificationCarousel';
import ChatInput from '@/components/ChatInput';
import AddPersonModal from '@/components/AddPersonModal';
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
  const [showAddPersonModal, setShowAddPersonModal] = useState(false);
  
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
    <div className="h-full flex flex-col overflow-hidden relative">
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

      <motion.button
        onClick={() => setShowAddPersonModal(true)}
        className="absolute bottom-24 right-4 w-12 h-12 rounded-full flex items-center justify-center shadow-lg z-30"
        style={{
          background: 'linear-gradient(135deg, hsl(255, 85%, 65%) 0%, hsl(280, 85%, 55%) 100%)',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        data-testid="button-add-person-fab"
      >
        <Plus className="w-6 h-6 text-white" />
      </motion.button>

      <AddPersonModal
        isOpen={showAddPersonModal}
        onClose={() => setShowAddPersonModal(false)}
        preselectedGroupId={selectedGroup || undefined}
      />
    </div>
  );
}
