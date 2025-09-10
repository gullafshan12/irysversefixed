import { create } from 'zustand';
import { WalletInfo, UserProfile, Theme } from '../types';

interface AppState {
  // Wallet state
  wallet: WalletInfo | null;
  isWalletModalOpen: boolean;
  
  // User state  
  user: UserProfile | null;
  
  // Theme state
  theme: Theme;
  
  // Navigation state
  currentPage: 'home' | 'search' | 'ai' | 'profile';
  
  // Actions
  setWallet: (wallet: WalletInfo | null) => void;
  setWalletModalOpen: (open: boolean) => void;
  setUser: (user: UserProfile | null) => void;
  setTheme: (theme: Theme) => void;
  setCurrentPage: (page: 'home' | 'search' | 'ai' | 'profile') => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  wallet: null,
  isWalletModalOpen: false,
  user: null,
  theme: { mode: 'dark' },
  currentPage: 'home',
  
  // Actions
  setWallet: (wallet) => set({ wallet }),
  setWalletModalOpen: (open) => set({ isWalletModalOpen: open }),
  setUser: (user) => set({ user }),
  setTheme: (theme) => set({ theme }),
  setCurrentPage: (page) => set({ currentPage: page }),
}));
