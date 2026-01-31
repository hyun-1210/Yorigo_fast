import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MobileLayout from "@/components/MobileLayout";
import Home from "@/pages/Home";
import Profile from "@/pages/Profile";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <MobileLayout>
          {(activeTab) => (
            activeTab === 'home' ? <Home /> : <Profile />
          )}
        </MobileLayout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
