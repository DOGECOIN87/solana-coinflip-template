import React, { useState, useEffect, useCallback } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { WalletModalButton } from "@solana/wallet-adapter-react-ui";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import Navbar from "./components/Navbar";
import Coin from "./components/Coin";
import DevPanel from "./components/DevPanel";
import DonateButton from "./components/DonateButton";
import {
  CoinSide,
  GameStatus,
  FlipResult,
  WalletState,
  ThemeConfig,
  ChainConfig,
} from "./types";
import { executeFlipTransaction } from "./services/walletService";

// ============================================================================
// TEMPLATE CONFIGURATION - CUSTOMIZE THESE VALUES FOR YOUR DEPLOYMENT
// ============================================================================

const DEFAULT_THEME: ThemeConfig = {
  backgroundImage: "",
  logoImage: "",
  texts: {
    title: "COIN",
    subtitle: "FLIP",
    connectBtn: "Connect Wallet",
    flipBtn: "FLIP COIN",
    flippingBtn: "Flipping...",
    winMessage: "YOU WIN",
    loseMessage: "YOU LOSE",
    currency: "SOL",
    oracleName: "🎲 Oracle",
  },
  colors: {
    primary: "#3b82f6", // blue-500
    secondary: "#8b5cf6", // violet-500
    background: "#0f172a", // slate-900
    cardBackground: "#1e293b", // slate-800
    text: "#f8fafc", // slate-50
  },
  coin: {
    headsImage: "",
    tailsImage: "",
    headsColor: "#fbbf24", // amber-400
    tailsColor: "#94a3b8", // slate-400
    headsScale: 1.0,
    tailsScale: 1.0,
  },
};

const DEFAULT_CHAIN_CONFIG: ChainConfig = {
  networkName: "Solana Devnet",
  rpcUrl: "https://api.devnet.solana.com",
  programId: "demo-mode", // Replace with your deployed program ID
  vrfProgramId: "demo-mode",
  tokenMint: "So11111111111111111111111111111111111111112", // Native SOL
  treasuryWallet: "demo-mode", // Replace with your vault PDA
  feePercentage: 0,
};

// ============================================================================

const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeConfig>(DEFAULT_THEME);
  const [chainConfig, setChainConfig] =
    useState<ChainConfig>(DEFAULT_CHAIN_CONFIG);

  const { connection } = useConnection();
  const { publicKey, connected, signTransaction } = useWallet();

  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    balance: 0,
  });

  const [gameState, setGameState] = useState<GameStatus>(GameStatus.IDLE);
  const [selectedSide, setSelectedSide] = useState<CoinSide>(CoinSide.HEADS);
  const [betAmount, setBetAmount] = useState<string>("0.1");
  const [history, setHistory] = useState<FlipResult[]>([]);
  const [lastResult, setLastResult] = useState<FlipResult | null>(null);

  const fetchBalance = useCallback(async () => {
    if (!publicKey || !connected) {
      setWallet({ connected: false, address: null, balance: 0 });
      return;
    }

    try {
      const solBalance = await connection.getBalance(publicKey);
      const balance = solBalance / LAMPORTS_PER_SOL;

      setWallet({
        connected: true,
        address: publicKey.toBase58(),
        balance,
      });
    } catch (e) {
      console.error("Failed to fetch balance", e);
      setWallet({ connected: true, address: publicKey.toBase58(), balance: 0 });
    }
  }, [publicKey, connected, connection]);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  const handleConnect = () => {};

  const handleFlip = async () => {
    if (!wallet.connected || !publicKey) return;
    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount <= 0 || amount > wallet.balance) {
      alert("Invalid bet amount");
      return;
    }

    setGameState(GameStatus.FLIPPING);
    setLastResult(null);

    try {
      const result = await executeFlipTransaction(
        amount,
        selectedSide,
        chainConfig,
        connection,
        { publicKey, signTransaction }
      );

      await fetchBalance();

      setTimeout(async () => {
        setLastResult(result);
        setGameState(result.won ? GameStatus.WON : GameStatus.LOST);
        setHistory((prev) => [result, ...prev].slice(0, 10));
      }, 500);
    } catch (error) {
      console.error("Flip failed", error);
      setGameState(GameStatus.IDLE);
    }
  };

  return (
    <div
      className="min-h-screen overflow-x-hidden relative transition-colors duration-300"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        backgroundImage: theme.backgroundImage
          ? `url(${theme.backgroundImage})`
          : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0 mix-blend-screen">
        <div
          className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[100px] opacity-10"
          style={{ backgroundColor: theme.colors.primary }}
        ></div>
        <div
          className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[100px] opacity-10"
          style={{ backgroundColor: theme.colors.secondary }}
        ></div>
      </div>

      <Navbar
        wallet={wallet}
        onConnect={handleConnect}
        theme={theme}
        WalletModalButton={WalletModalButton}
      />

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8 flex flex-col items-center">
        <Coin status={gameState} resultSide={lastResult?.side} theme={theme} />

        <div
          className="w-full max-w-md backdrop-blur-sm border rounded-2xl p-6 shadow-xl mt-8 transition-colors"
          style={{
            backgroundColor: `${theme.colors.cardBackground}80`,
            borderColor: `${theme.colors.text}20`,
          }}
        >
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setSelectedSide(CoinSide.HEADS)}
              className="flex-1 py-4 rounded-xl font-bold text-lg transition-all border-2"
              style={{
                borderColor:
                  selectedSide === CoinSide.HEADS
                    ? theme.colors.primary
                    : "transparent",
                backgroundColor:
                  selectedSide === CoinSide.HEADS
                    ? `${theme.colors.primary}20`
                    : `${theme.colors.background}50`,
                color:
                  selectedSide === CoinSide.HEADS
                    ? theme.colors.primary
                    : theme.colors.text,
              }}
            >
              HEADS
            </button>
            <button
              onClick={() => setSelectedSide(CoinSide.TAILS)}
              className="flex-1 py-4 rounded-xl font-bold text-lg transition-all border-2"
              style={{
                borderColor:
                  selectedSide === CoinSide.TAILS
                    ? theme.colors.secondary
                    : "transparent",
                backgroundColor:
                  selectedSide === CoinSide.TAILS
                    ? `${theme.colors.secondary}20`
                    : `${theme.colors.background}50`,
                color:
                  selectedSide === CoinSide.TAILS
                    ? theme.colors.secondary
                    : theme.colors.text,
              }}
            >
              TAILS
            </button>
          </div>

          <div className="mb-6">
            <label className="block text-xs uppercase tracking-wider font-bold mb-2 opacity-60">
              Wager Amount ({theme.texts.currency})
            </label>
            <div className="relative">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                className="w-full border rounded-xl py-3 px-4 text-xl font-mono focus:outline-none focus:ring-1 transition-all"
                style={{
                  backgroundColor: theme.colors.background,
                  borderColor: `${theme.colors.text}30`,
                  color: theme.colors.primary,
                }}
                placeholder="0.0"
              />
              <button
                onClick={() => setBetAmount((wallet.balance / 2).toString())}
                className="absolute right-12 top-1/2 -translate-y-1/2 text-xs opacity-60 hover:opacity-100 px-2"
              >
                HALF
              </button>
              <button
                onClick={() => setBetAmount(wallet.balance.toString())}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold hover:opacity-80 px-2"
                style={{ color: theme.colors.primary }}
              >
                MAX
              </button>
            </div>
          </div>

          <button
            disabled={!wallet.connected || gameState === GameStatus.FLIPPING}
            onClick={handleFlip}
            className="w-full py-4 rounded-xl font-black text-xl tracking-widest uppercase transition-all transform hover:-translate-y-1"
            style={{
              background: !wallet.connected
                ? theme.colors.cardBackground
                : gameState === GameStatus.FLIPPING
                  ? theme.colors.cardBackground
                  : `linear-gradient(to right, ${theme.colors.primary}, ${theme.colors.secondary})`,
              color: !wallet.connected
                ? `${theme.colors.text}50`
                : theme.colors.background,
              cursor:
                !wallet.connected || gameState === GameStatus.FLIPPING
                  ? "default"
                  : "pointer",
            }}
          >
            {gameState === GameStatus.FLIPPING
              ? theme.texts.flippingBtn
              : !wallet.connected
                ? "Connect Wallet First"
                : theme.texts.flipBtn}
          </button>
        </div>

        {/* History */}
        <div className="mt-12 w-full max-w-2xl">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2 opacity-60">
            Recent Activity
          </h3>
          <div className="space-y-2">
            {history.length === 0 ? (
              <div className="text-center py-8 italic opacity-50">
                No flips yet.
              </div>
            ) : (
              history.map((flip) => (
                <div
                  key={flip.id}
                  className="flex items-center justify-between p-4 border rounded-lg transition-colors"
                  style={{
                    backgroundColor: `${theme.colors.cardBackground}60`,
                    borderColor: `${theme.colors.text}10`,
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-2 h-12 rounded-full shadow-lg"
                      style={{
                        backgroundColor: flip.won
                          ? theme.colors.primary
                          : "#ef4444",
                      }}
                    ></div>
                    <div>
                      <span
                        className="font-bold"
                        style={{
                          color: flip.won ? theme.colors.primary : "#ef4444",
                        }}
                      >
                        {flip.won
                          ? theme.texts.winMessage
                          : theme.texts.loseMessage}
                      </span>
                      <div className="text-xs font-mono mt-1 opacity-40">
                        {flip.txHash}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="font-mono font-bold"
                      style={{
                        color: flip.won ? theme.colors.primary : "inherit",
                        opacity: flip.won ? 1 : 0.5,
                      }}
                    >
                      {flip.won ? "+" : "-"}
                      {flip.amount} {theme.texts.currency}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      <DevPanel
        theme={theme}
        setTheme={setTheme}
        chainConfig={chainConfig}
        setChainConfig={setChainConfig}
        wallet={wallet}
      />

      <DonateButton primaryColor={theme.colors.primary} />
    </div>
  );
};

export default App;
