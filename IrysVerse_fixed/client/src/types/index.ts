export interface WalletInfo {
  address: string;
  chain: 'ethereum' | 'solana';
  balance?: string;
}

export interface IrysUploadResult {
  id: string;
  timestamp: number;
  size: number;
  cost: string;
}

export interface PostData {
  content: string;
  mediaUrls?: string[];
  replyTo?: string;
}

export interface UserProfile {
  id: string;
  address: string;
  username?: string;
  bio?: string;
  avatar?: string;
  chain: 'ethereum' | 'solana';
}

export interface ChatMessageData {
  message: string;
  response?: string;
  timestamp: number;
  isUser: boolean;
}

export interface Theme {
  mode: 'light' | 'dark';
}
