# Deployment Guide

Complete guide to deploying your coin flip dApp on Solana.

## Prerequisites

- [Rust](https://rustup.rs/) installed
- [Solana CLI](https://docs.solana.com/cli/install-solana-cli-tools) v1.18+
- [Anchor CLI](https://www.anchor-lang.com/docs/installation) v0.30+
- A Solana wallet with SOL for deployment (~3 SOL recommended)

## Step 1: Create Deployment Wallet

```bash
# Generate a new keypair for deployment
solana-keygen new -o deploy-wallet.json

# Or use an existing wallet
solana config set --keypair /path/to/your-wallet.json
```

## Step 2: Get Devnet SOL

```bash
# Set to devnet
solana config set --url devnet

# Airdrop SOL (run multiple times if needed)
solana airdrop 2
solana airdrop 2
```

## Step 3: Initialize Anchor Project

```bash
# Create new Anchor project
anchor init coinflip_program --no-git
cd coinflip_program

# Copy the contract code
cp ../contracts/coinflip.rs programs/coinflip_program/src/lib.rs
```

## Step 4: Build the Program

```bash
# Build (this generates your program keypair)
anchor build

# Sync the program ID to your source code
anchor keys sync

# Rebuild with correct program ID
anchor build
```

## Step 5: Deploy to Devnet

```bash
anchor deploy --provider.cluster devnet
```

Save the **Program ID** from the output - you'll need it!

## Step 6: Initialize the Vault

Create `scripts/init-vault.ts`:

```typescript
import * as anchor from "@coral-xyz/anchor";
import { PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import * as fs from "fs";

const PROGRAM_ID = new PublicKey("YOUR_PROGRAM_ID_HERE");

async function main() {
  const connection = new anchor.web3.Connection(
    "https://api.devnet.solana.com",
    "confirmed"
  );

  const walletKeypair = anchor.web3.Keypair.fromSecretKey(
    Uint8Array.from(JSON.parse(fs.readFileSync("../deploy-wallet.json", "utf8")))
  );

  const wallet = new anchor.Wallet(walletKeypair);
  const provider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });

  const idl = JSON.parse(fs.readFileSync("./target/idl/coinflip_program.json", "utf8"));
  const program = new anchor.Program(idl, provider);

  // Derive vault PDA
  const [vaultPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault")],
    PROGRAM_ID
  );

  console.log("Vault PDA:", vaultPda.toBase58());

  // Initialize vault
  const tx = await program.methods
    .initialize()
    .accounts({
      vault: vaultPda,
      authority: wallet.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();

  console.log("Initialize tx:", tx);

  // Fund vault with 1 SOL
  const fundTx = await program.methods
    .fundVault(new anchor.BN(1 * LAMPORTS_PER_SOL))
    .accounts({
      vault: vaultPda,
      funder: wallet.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();

  console.log("Fund tx:", fundTx);
  console.log("Vault funded with 1 SOL");
}

main().catch(console.error);
```

Run it:

```bash
npx ts-node scripts/init-vault.ts
```

## Step 7: Update Frontend Configuration

Edit `services/walletService.ts`:

```typescript
const PROGRAM_ID = new PublicKey("YOUR_PROGRAM_ID");
const VAULT_PDA = new PublicKey("YOUR_VAULT_PDA");
```

Edit `App.tsx`:

```typescript
const DEFAULT_CHAIN_CONFIG: ChainConfig = {
  networkName: "Solana Devnet",
  rpcUrl: "https://api.devnet.solana.com",
  programId: "YOUR_PROGRAM_ID",
  treasuryWallet: "YOUR_VAULT_PDA",
  // ...
};
```

## Step 8: Test Your Deployment

1. Run `npm run dev`
2. Connect a wallet with devnet SOL
3. Place a small bet
4. Verify the transaction on [Solana Explorer](https://explorer.solana.com/?cluster=devnet)

## Mainnet Deployment

For mainnet:

1. Change RPC URL to mainnet
2. Use real SOL for deployment (~3 SOL)
3. Fund vault with adequate bankroll
4. Consider integrating [Switchboard VRF](https://switchboard.xyz/) for provably fair randomness

```bash
solana config set --url mainnet-beta
anchor deploy --provider.cluster mainnet
```

## Troubleshooting

### "Insufficient funds"
- Airdrop more devnet SOL
- Check wallet balance: `solana balance`

### "Program deployment failed"
- Ensure you have enough SOL (~2.5 SOL for deployment)
- Try increasing compute budget

### "Transaction simulation failed"
- Check vault has enough funds for payouts
- Verify program ID matches in all files

## Security Considerations

- The included randomness is pseudo-random (slot + timestamp)
- For production, integrate Switchboard VRF
- Never expose your deployment wallet private key
- Consider adding bet limits and cooldowns
