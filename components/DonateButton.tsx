import React, { useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";

// Creator's wallet - mattrick.sol
const CREATOR_WALLET = "mattrick.sol";
// Fallback address if .sol resolution fails
// To resolve .sol domains, integrate @bonfida/spl-name-service
const CREATOR_ADDRESS = new PublicKey(
  "CBKoop43FQURcQsjrHjHg5wQ1L4t1rhk4eFuJXNYwyZP" // mattrick.sol resolved address
);

interface DonateButtonProps {
  primaryColor?: string;
}

const DonateButton: React.FC<DonateButtonProps> = ({
  primaryColor = "#3b82f6",
}) => {
  const { connection } = useConnection();
  const { publicKey, signTransaction, connected } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("0.1");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [txHash, setTxHash] = useState("");

  const handleDonate = async () => {
    if (!publicKey || !signTransaction) {
      alert("Please connect your wallet first");
      return;
    }

    const solAmount = parseFloat(amount);
    if (isNaN(solAmount) || solAmount <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    setStatus("sending");

    try {
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: CREATOR_ADDRESS,
          lamports: Math.floor(solAmount * LAMPORTS_PER_SOL),
        })
      );

      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      const signedTx = await signTransaction(transaction);
      const signature = await connection.sendRawTransaction(
        signedTx.serialize()
      );

      await connection.confirmTransaction({
        signature,
        blockhash,
        lastValidBlockHeight,
      });

      setTxHash(signature);
      setStatus("success");
    } catch (error) {
      console.error("Donation failed:", error);
      setStatus("error");
    }
  };

  const resetAndClose = () => {
    setIsOpen(false);
    setStatus("idle");
    setTxHash("");
    setAmount("0.1");
  };

  return (
    <>
      {/* Floating Donate Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all hover:scale-105"
        style={{
          backgroundColor: `${primaryColor}20`,
          border: `1px solid ${primaryColor}50`,
          color: primaryColor,
        }}
      >
        <span>💝</span>
        <span className="text-sm font-medium">Support Creator</span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
            {status === "success" ? (
              <div className="text-center">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Thank You!
                </h3>
                <p className="text-slate-400 text-sm mb-4">
                  Your support means the world!
                </p>
                <a
                  href={`https://solscan.io/tx/${txHash}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm underline mb-4 block"
                  style={{ color: primaryColor }}
                >
                  View Transaction
                </a>
                <button
                  onClick={resetAndClose}
                  className="w-full py-2 rounded-lg font-medium text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white">
                    Support the Creator
                  </h3>
                  <button
                    onClick={resetAndClose}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <p className="text-slate-400 text-sm mb-4">
                  This template was created by{" "}
                  <span className="font-mono" style={{ color: primaryColor }}>
                    {CREATOR_WALLET}
                  </span>
                  . If you find it useful, consider sending a tip!
                </p>

                <div className="mb-4">
                  <label className="block text-xs text-slate-500 mb-1">
                    Amount (SOL)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                      placeholder="0.1"
                      step="0.1"
                      min="0.01"
                    />
                    <button
                      onClick={() => setAmount("0.1")}
                      className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:bg-slate-700"
                    >
                      0.1
                    </button>
                    <button
                      onClick={() => setAmount("0.5")}
                      className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:bg-slate-700"
                    >
                      0.5
                    </button>
                    <button
                      onClick={() => setAmount("1")}
                      className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:bg-slate-700"
                    >
                      1
                    </button>
                  </div>
                </div>

                {status === "error" && (
                  <p className="text-red-400 text-sm mb-4">
                    Transaction failed. Please try again.
                  </p>
                )}

                <button
                  onClick={handleDonate}
                  disabled={!connected || status === "sending"}
                  className="w-full py-3 rounded-lg font-bold text-white transition-all disabled:opacity-50"
                  style={{
                    backgroundColor: connected ? primaryColor : "#475569",
                  }}
                >
                  {!connected
                    ? "Connect Wallet First"
                    : status === "sending"
                      ? "Sending..."
                      : `Send ${amount} SOL`}
                </button>

                <p className="text-center text-xs text-slate-500 mt-3">
                  Donations go directly to {CREATOR_WALLET}
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default DonateButton;
