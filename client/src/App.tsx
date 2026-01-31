import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MobileLayout, { NavigationState } from "@/components/MobileLayout";
import Home from "@/pages/Home";
import People from "@/pages/People";
import Alerts from "@/pages/Alerts";
import Coach from "@/pages/Coach";
import Profile from "@/pages/Profile";
import PersonDetail from "@/pages/PersonDetail";
import Landing from "@/pages/Landing";
import Onboarding from "@/pages/Onboarding";
import { useAuth } from "@/hooks/use-auth";
import { useRelationships } from "@/hooks/useRelationships";
import { useProfile } from "@/hooks/useProfile";
import { RelationshipGroup } from "@/lib/data";

function AppContent() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: apiGroups } = useRelationships();

  const onboardingComplete = profile?.onboardingCompleted ?? false;

  const handleOnboardingComplete = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
  };

  const renderContent = (navState: NavigationState, setNavState: (state: NavigationState) => void) => {
    if (navState.personId) {
      return <PersonDetail 
          personId={navState.personId} 
          onBack={() => setNavState({ tab: 'people' })} 
          groups={(apiGroups ?? undefined) as RelationshipGroup[] | undefined}
          onNavigateToAddEvent={(personId) => setNavState({ tab: 'alerts', alertsSubTab: 'events', eventPersonId: personId })}
        />;
    }

    switch (navState.tab) {
      case 'home':
        return <Home onNavigate={(state) => setNavState({ tab: state.tab || 'home', ...state })} />;
      case 'people':
        return <People 
          onSelectPerson={(id) => setNavState({ tab: 'people', personId: id })} 
          groups={(apiGroups ?? undefined) as RelationshipGroup[] | undefined}
          onNavigateToAddEvent={(personId) => setNavState({ tab: 'alerts', alertsSubTab: 'events', eventPersonId: personId })}
        />;
      case 'alerts':
        return <Alerts 
          initialTab={navState.alertsSubTab || 'overview'} 
          eventPersonId={navState.eventPersonId}
          onClearEventPerson={() => setNavState({ ...navState, eventPersonId: undefined })}
        />;
      case 'coach':
        return <Coach />;
      case 'profile':
        return <Profile />;
      default:
        return <Home onNavigate={(state) => setNavState({ tab: state.tab || 'home', ...state })} />;
    }
  };

  // Loading state
  if (isLoading || (isAuthenticated && profileLoading)) {
    return (
      <MobileLayout>
        {() => (
          <div className="h-full flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </MobileLayout>
    );
  }

  // Not authenticated - show landing page
  if (!isAuthenticated) {
    return (
      <MobileLayout>
        {() => <Landing />}
      </MobileLayout>
    );
  }

  // Authenticated but not onboarded
  if (!onboardingComplete) {
    return (
      <MobileLayout>
        {() => (
          <Onboarding 
            onComplete={handleOnboardingComplete} 
            userName={user?.firstName || ''} 
          />
        )}
      </MobileLayout>
    );
  }

  // Fully authenticated and onboarded
  return (
    <MobileLayout>
      {renderContent}
    </MobileLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
