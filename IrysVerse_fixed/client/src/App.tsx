import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAppStore } from "./store/app-store";
import { Header } from "./components/layout/header";
import { BottomNavigation } from "./components/layout/bottom-navigation";
import { WalletModal } from "./components/wallet/wallet-modal";
import Home from "./pages/home";
import Search from "./pages/search";
import AIChat from "./pages/ai-chat";
import Profile from "./pages/profile";
import NotFound from "@/pages/not-found";

function Router() {
  const { currentPage } = useAppStore();

  // Render current page based on state
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home />;
      case 'search':
        return <Search />;
      case 'ai':
        return <AIChat />;
      case 'profile':
        return <Profile />;
      default:
        return <NotFound />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pb-20">
        {renderCurrentPage()}
      </main>
      <BottomNavigation />
      <WalletModal />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
