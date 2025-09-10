import { useState } from 'react';
import { useAppStore } from '../store/app-store';
import { walletService } from '../services/wallet-service';
import { irysService } from '../services/irys-service';
import { useToast } from './use-toast';

export function useWallet() {
  const { wallet, setWallet, setWalletModalOpen } = useAppStore();
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();

  const connectWallet = async (type: 'metamask' | 'walletconnect' | 'phantom') => {
    setIsConnecting(true);
    
    try {
      let walletInfo = null;
      
      switch (type) {
        case 'metamask':
          walletInfo = await walletService.connectMetaMask();
          break;
        case 'walletconnect':
          walletInfo = await walletService.connectWalletConnect();
          break;
        case 'phantom':
          walletInfo = await walletService.connectPhantom();
          break;
      }

      if (walletInfo) {
        // Get balance
        const balance = await walletService.getBalance(walletInfo);
        walletInfo.balance = balance;
        
        // Initialize Irys
        await irysService.initialize(walletInfo.address);
        
        setWallet(walletInfo);
        setWalletModalOpen(false);
        
        toast({
          title: "Wallet Connected",
          description: `Connected ${type} wallet successfully`,
        });
      }
    } catch (error: any) {
      toast({
        title: "Connection Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setWallet(null);
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected",
    });
  };

  return {
    wallet,
    isConnecting,
    connectWallet,
    disconnectWallet,
  };
}
