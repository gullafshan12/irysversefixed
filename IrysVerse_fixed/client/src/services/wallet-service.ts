import { WalletInfo } from '../types';

export class WalletService {
  // MetaMask connection
  async connectMetaMask(): Promise<WalletInfo | null> {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask not found. Please install MetaMask extension.');
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      return {
        address: accounts[0],
        chain: 'ethereum',
      };
    } catch (error: any) {
      throw new Error(`Failed to connect MetaMask: ${error.message}`);
    }
  }

  // WalletConnect (simplified for demo)
  async connectWalletConnect(): Promise<WalletInfo | null> {
    // In production: Implement WalletConnect v2
    throw new Error('WalletConnect integration coming soon');
  }

  // Phantom wallet connection
  async connectPhantom(): Promise<WalletInfo | null> {
    if (typeof window === 'undefined' || !window.solana) {
      throw new Error('Phantom wallet not found. Please install Phantom extension.');
    }

    try {
      const response = await window.solana.connect();
      
      return {
        address: response.publicKey.toString(),
        chain: 'solana',
      };
    } catch (error: any) {
      throw new Error(`Failed to connect Phantom: ${error.message}`);
    }
  }

  // Get wallet balance
  async getBalance(wallet: WalletInfo): Promise<string> {
    if (wallet.chain === 'ethereum' && window.ethereum) {
      try {
        const balance = await window.ethereum.request({
          method: 'eth_getBalance',
          params: [wallet.address, 'latest'],
        });
        
        // Convert from wei to ETH
        const ethBalance = parseInt(balance, 16) / Math.pow(10, 18);
        return ethBalance.toFixed(4);
      } catch (error) {
        return '0.0000';
      }
    }
    
    if (wallet.chain === 'solana' && window.solana) {
      // In production: Get SOL balance
      return '0.0000';
    }
    
    return '0.0000';
  }
}

// Extend Window interface for wallet types
declare global {
  interface Window {
    ethereum?: any;
    solana?: any;
  }
}

export const walletService = new WalletService();
