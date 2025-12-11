import React from 'react';
import { WalletState, ThemeConfig } from '../types';
import { WalletModalButton } from '@solana/wallet-adapter-react-ui';

interface NavbarProps {
  wallet: WalletState;
  onConnect: () => void;
  theme: ThemeConfig;
  WalletModalButton: typeof WalletModalButton;
}

const Navbar: React.FC<NavbarProps> = ({ wallet, onConnect, theme, WalletModalButton }) => {
  return (
    <nav className="w-full p-6 flex justify-between items-center backdrop-blur-md border-b sticky top-0 z-40 transition-colors"
         style={{ 
           backgroundColor: `${theme.colors.background}80`, // 80 hex alpha = 50%
           borderColor: `${theme.colors.primary}30`
         }}
    >
      <div className="flex items-center gap-2">
        {theme.logoImage ? (
           <img 
             src={theme.logoImage} 
             alt="Logo" 
             className="w-8 h-8 object-contain"
           />
        ) : (
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold"
            style={{ background: theme.colors.primary, color: theme.colors.background }}
          >
            {theme.texts.title.charAt(0)}
          </div>
        )}
        
        <h1 className="text-xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r"
            style={{ 
              backgroundImage: `linear-gradient(to right, ${theme.colors.primary}, ${theme.colors.secondary})`
            }}
        >
          {theme.texts.title} <span className="font-light text-sm" style={{ color: theme.colors.text }}>{theme.texts.subtitle}</span>
        </h1>
      </div>

      <WalletModalButton
        className="!p-0 !bg-transparent !shadow-none !hover:bg-transparent"
        style={{
          backgroundColor: 'transparent',
          boxShadow: 'none',
          padding: 0,
        }}
      >
        <button
          onClick={onConnect} // This is a no-op now, but kept for consistency
          className={`
            px-4 py-2 rounded-lg font-bold text-sm transition-all duration-300
          `}
          style={{
            backgroundColor: wallet.connected ? `${theme.colors.primary}20` : theme.colors.primary,
            color: wallet.connected ? theme.colors.primary : theme.colors.background,
            borderColor: wallet.connected ? theme.colors.primary : 'transparent',
            borderWidth: wallet.connected ? 1 : 0,
            boxShadow: wallet.connected ? 'none' : `0 0 20px ${theme.colors.primary}66`
          }}
        >
          {wallet.connected ? (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: theme.colors.primary }}></span>
              {wallet.address?.slice(0, 4)}...{wallet.address?.slice(-4)} 
              <span className="ml-2 opacity-60">| {wallet.balance.toFixed(2)} {theme.texts.currency}</span>
            </div>
          ) : (
            theme.texts.connectBtn
          )}
        </button>
      </WalletModalButton>
    </nav>
  );
};

export default Navbar;