import { useAppStore } from '../../store/app-store';
import { Home, Search, Bot, User } from 'lucide-react';
import { cn } from '../../lib/utils';

export function BottomNavigation() {
  const { currentPage, setCurrentPage } = useAppStore();

  const navItems = [
    { id: 'home' as const, icon: Home, label: 'Home' },
    { id: 'search' as const, icon: Search, label: 'Search' },
    { id: 'ai' as const, icon: Bot, label: 'AI' },
    { id: 'profile' as const, icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t border-border z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-around py-3">
          {navItems.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setCurrentPage(id)}
              className={cn(
                "flex flex-col items-center space-y-1 transition-colors",
                currentPage === id
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`button-nav-${id}`}
            >
              {id === 'profile' ? (
                <div className="w-6 h-6 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                  <span className="text-primary-foreground font-semibold text-xs">U</span>
                </div>
              ) : (
                <Icon className="w-6 h-6" />
              )}
              <span className="text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
