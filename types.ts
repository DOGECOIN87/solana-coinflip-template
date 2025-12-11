export enum CoinSide {
  HEADS = 'HEADS',
  TAILS = 'TAILS',
}

export enum GameStatus {
  IDLE = 'IDLE',
  FLIPPING = 'FLIPPING',
  WON = 'WON',
  LOST = 'LOST',
}

export interface FlipResult {
  id: string;
  timestamp: number;
  side: CoinSide;
  won: boolean;
  amount: number;
  txHash: string;
}

export interface WalletState {
  connected: boolean;
  address: string | null;
  balance: number;
}

export type NetworkType = 'MAINNET' | 'DEVNET' | 'TESTNET';

export interface ChainConfig {
  networkName: string;
  rpcUrl: string;
  programId: string;     // The smart contract ID
  vrfProgramId: string;  // The Ephemeral VRF Program ID
  tokenMint: string;     // The SPL token address
  treasuryWallet: string;// Fee/House wallet
  feePercentage: number;
}

export interface ThemeConfig {
  backgroundImage: string;
  logoImage: string; // New: App Logo
  texts: {
    title: string;
    subtitle: string;
    connectBtn: string;
    flipBtn: string;
    flippingBtn: string;
    winMessage: string;
    loseMessage: string;
    currency: string;
    oracleName: string;
  };
  colors: {
    primary: string;        
    secondary: string;      
    background: string;     
    cardBackground: string; 
    text: string;           
  };
  coin: {
    headsImage: string;     
    tailsImage: string;     
    headsColor: string;     
    tailsColor: string;
    headsScale: number; // New: Resize factor
    tailsScale: number; // New: Resize factor
  }
}