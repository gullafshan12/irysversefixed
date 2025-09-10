import { useAppStore } from '../../store/app-store';
import { useWallet } from '../../hooks/use-wallet';
import { useTheme } from '../../hooks/use-theme';
import { Button } from '../ui/button';
import { Moon, Sun } from 'lucide-react';

export function Header() {
  const { setWalletModalOpen } = useAppStore();
  const { wallet } = useWallet();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4">
        <div className="flex items-center space-x-3">
          {/* IRYS Logo */}
          <div className="bg-primary rounded-lg p-2">
            <span className="text-primary-foreground font-bold text-lg" data-testid="logo-irys">IRYS</span>
          </div>
          <h1 className="text-xl font-bold gradient-text" data-testid="app-title">IrysVerse</h1>
        </div>
        
        <div className="ml-auto flex items-center space-x-4">
          {/* Performance Indicator */}
          <div className="hidden sm:flex items-center space-x-2 bg-muted px-3 py-1 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full performance-indicator"></div>
            <span className="text-xs text-muted-foreground" data-testid="performance-indicator">100k TPS</span>
          </div>
          
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          
          {/* Wallet Connection */}
          {wallet ? (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground" data-testid="text-wallet-address">
                {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
              </span>
              <span className="text-sm font-medium" data-testid="text-wallet-balance">
                {wallet.balance} {wallet.chain === 'ethereum' ? 'ETH' : 'SOL'}
              </span>
            </div>
          ) : (
            <Button
              onClick={() => setWalletModalOpen(true)}
              data-testid="button-connect-wallet"
            >
              Connect Wallet
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
