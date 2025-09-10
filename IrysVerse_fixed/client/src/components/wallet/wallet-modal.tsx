import { useAppStore } from '../../store/app-store';
import { useWallet } from '../../hooks/use-wallet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { X } from 'lucide-react';

export function WalletModal() {
  const { isWalletModalOpen, setWalletModalOpen } = useAppStore();
  const { connectWallet, isConnecting } = useWallet();

  const walletOptions = [
    {
      id: 'metamask' as const,
      name: 'MetaMask',
      description: 'Connect using browser extension',
      color: 'bg-orange-500',
      letter: 'M',
      category: 'EVM Wallets',
    },
    {
      id: 'walletconnect' as const,
      name: 'WalletConnect',
      description: 'Scan QR code with your wallet',
      color: 'bg-blue-500',
      letter: 'W',
      category: 'EVM Wallets',
    },
    {
      id: 'phantom' as const,
      name: 'Phantom',
      description: 'Connect to Solana network',
      color: 'bg-purple-500',
      letter: 'P',
      category: 'Solana Wallets',
    },
  ];

  const evmWallets = walletOptions.filter(w => w.category === 'EVM Wallets');
  const solanaWallets = walletOptions.filter(w => w.category === 'Solana Wallets');

  return (
    <Dialog open={isWalletModalOpen} onOpenChange={setWalletModalOpen}>
      <DialogContent className="sm:max-w-md glassmorphism">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Connect Wallet
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setWalletModalOpen(false)}
              data-testid="button-close-wallet-modal"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">EVM Wallets</h4>
            <div className="space-y-2">
              {evmWallets.map((wallet) => (
                <Button
                  key={wallet.id}
                  variant="outline"
                  className="w-full justify-start p-4 h-auto"
                  onClick={() => connectWallet(wallet.id)}
                  disabled={isConnecting}
                  data-testid={`button-connect-${wallet.id}`}
                >
                  <div className={`w-8 h-8 ${wallet.color} rounded-lg flex items-center justify-center mr-3`}>
                    <span className="text-white font-bold text-xs">{wallet.letter}</span>
                  </div>
                  <div className="text-left">
                    <p className="font-medium">{wallet.name}</p>
                    <p className="text-sm text-muted-foreground">{wallet.description}</p>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Solana Wallets</h4>
            <div className="space-y-2">
              {solanaWallets.map((wallet) => (
                <Button
                  key={wallet.id}
                  variant="outline"
                  className="w-full justify-start p-4 h-auto"
                  onClick={() => connectWallet(wallet.id)}
                  disabled={isConnecting}
                  data-testid={`button-connect-${wallet.id}`}
                >
                  <div className={`w-8 h-8 ${wallet.color} rounded-lg flex items-center justify-center mr-3`}>
                    <span className="text-white font-bold text-xs">{wallet.letter}</span>
                  </div>
                  <div className="text-left">
                    <p className="font-medium">{wallet.name}</p>
                    <p className="text-sm text-muted-foreground">{wallet.description}</p>
                  </div>
                </Button>
              ))}
            </div>
          </div>
          
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground">
              By connecting a wallet, you agree to our Terms of Service and acknowledge that your data will be stored on the Irys datachain.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
