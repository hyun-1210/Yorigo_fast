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

function App() {
  const renderContent = (navState: NavigationState, setNavState: (state: NavigationState) => void) => {
    if (navState.personId) {
      return <PersonDetail personId={navState.personId} onBack={() => setNavState({ tab: 'people' })} />;
    }

    switch (navState.tab) {
      case 'home':
        return <Home onNavigate={(tab) => setNavState({ tab })} />;
      case 'people':
        return <People onSelectPerson={(id) => setNavState({ tab: 'people', personId: id })} />;
      case 'alerts':
        return <Alerts />;
      case 'coach':
        return <Coach />;
      case 'profile':
        return <Profile />;
      default:
        return <Home onNavigate={(tab) => setNavState({ tab })} />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <MobileLayout>
          {renderContent}
        </MobileLayout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
