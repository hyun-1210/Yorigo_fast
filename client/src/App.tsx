import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MobileLayout, { TabType } from "@/components/MobileLayout";
import Home from "@/pages/Home";
import People from "@/pages/People";
import Alerts from "@/pages/Alerts";
import Coach from "@/pages/Coach";
import Profile from "@/pages/Profile";

function App() {
  const renderTab = (activeTab: TabType, setActiveTab: (tab: TabType) => void) => {
    switch (activeTab) {
      case 'home':
        return <Home onNavigate={setActiveTab} />;
      case 'people':
        return <People />;
      case 'alerts':
        return <Alerts />;
      case 'coach':
        return <Coach />;
      case 'profile':
        return <Profile />;
      default:
        return <Home onNavigate={setActiveTab} />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <MobileLayout>
          {renderTab}
        </MobileLayout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
