import React, { useEffect, useState, useRef } from 'react';
import { CoinSide, GameStatus, ThemeConfig } from '../types';

interface CoinProps {
  status: GameStatus;
  resultSide?: CoinSide;
  theme: ThemeConfig;
}

const Coin: React.FC<CoinProps> = ({ status, resultSide, theme }) => {
  const [rotation, setRotation] = useState(0);
  const [transition, setTransition] = useState('transform 0s');
  
  // Track image loading errors to fallback gracefully
  const [imageError, setImageError] = useState<{ heads: boolean; tails: boolean }>({ 
    heads: false, 
    tails: false 
  });
  
  // Reset errors when URLs change in dev mode
  useEffect(() => {
    setImageError({ heads: false, tails: false });
  }, [theme.coin.headsImage, theme.coin.tailsImage]);
  
  const spinStartRef = useRef<{ time: number; startRot: number }>({ time: 0, startRot: 0 });

  useEffect(() => {
    if (status === GameStatus.FLIPPING) {
      const duration = 20000; 
      const rotations = 20000;
      
      spinStartRef.current = { time: Date.now(), startRot: rotation };
      
      setTransition(`transform ${duration}ms linear`);
      setRotation(prev => prev + rotations);
      
    } else if (status === GameStatus.WON || status === GameStatus.LOST) {
      const now = Date.now();
      const elapsed = now - spinStartRef.current.time;
      const estimatedCurrentRot = spinStartRef.current.startRot + elapsed;
      
      const targetMod = resultSide === CoinSide.HEADS ? 0 : 180;
      const extraSpins = 1080;
      const nextMultiple = Math.ceil(estimatedCurrentRot / 360) * 360;
      let target = nextMultiple + extraSpins + targetMod;
      
      if (target < estimatedCurrentRot + 720) {
        target += 360;
      }

      setTransition('transform 2.5s cubic-bezier(0.2, 0.8, 0.2, 1)');
      setRotation(target);
    }
  }, [status, resultSide]); 

  return (
    <div className="relative w-64 h-64 perspective-1000 mx-auto my-12 group cursor-pointer">
      <div
        id="coin-inner"
        className="relative w-full h-full preserve-3d"
        style={{ 
            transform: `rotateY(${rotation}deg)`,
            transition: transition 
        }}
      >
        {/* Heads Side */}
        <div 
          className="absolute w-full h-full rounded-full backface-hidden shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center overflow-hidden border-4"
          style={{ 
            backgroundColor: theme.coin.headsColor,
            borderColor: theme.colors.primary,
            boxShadow: `0 0 50px ${theme.colors.primary}50` 
          }}
        >
          {theme.coin.headsImage && !imageError.heads ? (
            <img 
              src={theme.coin.headsImage} 
              alt="Heads" 
              className="w-full h-full object-cover rounded-full" 
              style={{ transform: `scale(${theme.coin.headsScale || 1})` }}
              onError={() => setImageError(prev => ({ ...prev, heads: true }))}
            />
          ) : (
            <>
              {/* Default Graphic */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
              <div className="absolute inset-2 rounded-full border-2 border-dashed border-black/20"></div>
              <div className="text-center relative z-10 text-black/70">
                <span className="block text-6xl font-bold drop-shadow-md">G</span>
              </div>
            </>
          )}
        </div>

        {/* Tails Side */}
        <div 
          className="absolute w-full h-full rounded-full backface-hidden rotate-y-180 shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center overflow-hidden border-4"
          style={{ 
            backgroundColor: theme.coin.tailsColor,
            borderColor: theme.colors.secondary,
            boxShadow: `0 0 50px ${theme.colors.secondary}50`
          }}
        >
          {theme.coin.tailsImage && !imageError.tails ? (
            <img 
              src={theme.coin.tailsImage} 
              alt="Tails" 
              className="w-full h-full object-cover rounded-full" 
              style={{ transform: `scale(${theme.coin.tailsScale || 1})` }}
              onError={() => setImageError(prev => ({ ...prev, tails: true }))}
            />
          ) : (
             <>
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute inset-2 rounded-full border-2 border-dotted border-black/20"></div>
                <div className="text-center relative z-10 text-black/70">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                </div>
             </>
          )}
        </div>
      </div>
      
      {/* Platform/Shadow */}
      <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-48 h-12 bg-black/40 blur-xl rounded-[100%] transition-transform duration-500" 
           style={{ transform: `translateX(-50%) scale(${status === GameStatus.FLIPPING ? 0.8 : 1})` }}></div>
    </div>
  );
};

export default Coin;