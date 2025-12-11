import { CoinSide, FlipResult, ChainConfig } from "../types";
import {
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
  Transaction,
  TransactionInstruction,
  SystemProgram,
} from "@solana/web3.js";

// ============================================================================
// CONFIGURATION - UPDATE THESE AFTER DEPLOYING YOUR SMART CONTRACT
// ============================================================================

// Your deployed program ID (from `anchor deploy`)
const PROGRAM_ID = new PublicKey("11111111111111111111111111111111"); // REPLACE THIS

// Your vault PDA address (from initialization script)
const VAULT_PDA = new PublicKey("11111111111111111111111111111111"); // REPLACE THIS

// Flip instruction discriminator (from your IDL)
const FLIP_DISCRIMINATOR = new Uint8Array([24, 243, 78, 161, 192, 246, 102, 103]);

// ============================================================================

/**
 * Execute a coin flip transaction on-chain
 */
export const executeFlipTransaction = async (
  amount: number,
  chosenSide: CoinSide,
  chainConfig: ChainConfig,
  connection: Connection,
  wallet: {
    publicKey: PublicKey | null;
    signTransaction?: (tx: Transaction) => Promise<Transaction>;
  }
): Promise<FlipResult> => {
  if (!wallet.publicKey) {
    throw new Error("Wallet not connected.");
  }

  // Demo mode fallback
  if (chainConfig.programId === "demo-mode") {
    return executeDemoFlip(amount, chosenSide);
  }

  const amountLamports = BigInt(Math.floor(amount * LAMPORTS_PER_SOL));
  const side = chosenSide === CoinSide.HEADS ? 0 : 1;

  // Build instruction data: discriminator + amount (u64 LE) + chosen_side (u8)
  const data = new Uint8Array(8 + 8 + 1);
  data.set(FLIP_DISCRIMINATOR, 0);

  const amountBytes = new ArrayBuffer(8);
  new DataView(amountBytes).setBigUint64(0, amountLamports, true);
  data.set(new Uint8Array(amountBytes), 8);
  data[16] = side;

  const instruction = new TransactionInstruction({
    keys: [
      { pubkey: VAULT_PDA, isSigner: false, isWritable: true },
      { pubkey: wallet.publicKey, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    programId: PROGRAM_ID,
    data,
  });

  const transaction = new Transaction().add(instruction);

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash();
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;

  if (!wallet.signTransaction) {
    throw new Error("Wallet does not support signing transactions");
  }

  const signedTx = await wallet.signTransaction(transaction);
  const txHash = await connection.sendRawTransaction(signedTx.serialize());

  await connection.confirmTransaction({
    signature: txHash,
    blockhash,
    lastValidBlockHeight,
  });

  // Parse transaction logs to determine outcome
  const txDetails = await connection.getTransaction(txHash, {
    commitment: "confirmed",
    maxSupportedTransactionVersion: 0,
  });

  let won = false;
  let outcomeSide = CoinSide.HEADS;

  if (txDetails?.meta?.logMessages) {
    for (const log of txDetails.meta.logMessages) {
      if (log.includes("Player WON")) {
        won = true;
      }
      if (log.includes("Player LOST")) {
        won = false;
      }
    }
  }

  if (won) {
    outcomeSide = chosenSide;
  } else {
    outcomeSide = chosenSide === CoinSide.HEADS ? CoinSide.TAILS : CoinSide.HEADS;
  }

  return {
    id: txHash.slice(0, 8),
    timestamp: Date.now(),
    side: outcomeSide,
    won,
    amount,
    txHash: `${txHash.slice(0, 8)}...${txHash.slice(-8)}`,
  };
};

/**
 * Demo mode - simulates a fair 50/50 flip without blockchain
 */
const executeDemoFlip = async (
  amount: number,
  chosenSide: CoinSide
): Promise<FlipResult> => {
  await new Promise((resolve) =>
    setTimeout(resolve, 1500 + Math.random() * 1000)
  );

  const isHeads = Math.random() > 0.5;
  const outcomeSide = isHeads ? CoinSide.HEADS : CoinSide.TAILS;
  const won = chosenSide === outcomeSide;

  const mockTxHash = Array.from({ length: 64 }, () =>
    "0123456789abcdef"[Math.floor(Math.random() * 16)]
  ).join("");

  return {
    id: Math.random().toString(36).substring(7),
    timestamp: Date.now(),
    side: outcomeSide,
    won,
    amount,
    txHash: `${mockTxHash.slice(0, 8)}...${mockTxHash.slice(-8)} (demo)`,
  };
};

/**
 * Get SOL balance for a wallet
 */
export const getSolBalance = async (
  connection: Connection,
  publicKey: string
): Promise<number> => {
  try {
    const balance = await connection.getBalance(new PublicKey(publicKey));
    return balance / LAMPORTS_PER_SOL;
  } catch (e) {
    console.error("Failed to fetch SOL balance:", e);
    return 0;
  }
};
