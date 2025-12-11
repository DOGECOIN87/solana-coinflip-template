# API Reference

Technical documentation for the coin flip smart contract and frontend services.

## Smart Contract (Anchor Program)

### Program ID

After deployment, your program will have a unique ID like:
```
2pFyjaVbhrdj4AnWn1GBDEb9jBqwJm2ib6oK5RkQxnjh
```

### Instructions

#### `initialize`

Creates the game vault PDA. Call once after deployment.

**Accounts:**
| Name | Type | Description |
|------|------|-------------|
| vault | PDA | Game vault (derived from seed "vault") |
| authority | Signer | Deployment wallet |
| system_program | Program | System program |

**Example:**
```typescript
await program.methods
  .initialize()
  .accounts({
    vault: vaultPda,
    authority: wallet.publicKey,
    systemProgram: SystemProgram.programId,
  })
  .rpc();
```

---

#### `flip`

Execute a coin flip bet.

**Arguments:**
| Name | Type | Description |
|------|------|-------------|
| amount | u64 | Bet amount in lamports |
| chosen_side | u8 | 0 = heads, 1 = tails |

**Accounts:**
| Name | Type | Description |
|------|------|-------------|
| vault | PDA | Game vault |
| player | Signer | Player's wallet |
| system_program | Program | System program |

**Example:**
```typescript
await program.methods
  .flip(new BN(0.1 * LAMPORTS_PER_SOL), 0) // 0.1 SOL on heads
  .accounts({
    vault: vaultPda,
    player: wallet.publicKey,
    systemProgram: SystemProgram.programId,
  })
  .rpc();
```

**Emits:** `FlipResult` event

---

#### `fund_vault`

Add funds to the vault for payouts.

**Arguments:**
| Name | Type | Description |
|------|------|-------------|
| amount | u64 | Amount in lamports |

**Accounts:**
| Name | Type | Description |
|------|------|-------------|
| vault | PDA | Game vault |
| funder | Signer | Funding wallet |
| system_program | Program | System program |

---

### Events

#### `FlipResult`

Emitted after each flip.

```typescript
{
  player: PublicKey,    // Player's wallet
  amount: u64,          // Bet amount
  chosen_side: u8,      // 0 or 1
  outcome: u8,          // Actual result (0 or 1)
  won: bool,            // Did player win?
  timestamp: i64,       // Unix timestamp
  slot: u64,            // Solana slot
}
```

---

### Accounts

#### `Vault`

```typescript
{
  authority: PublicKey,  // Deployment wallet
  bump: u8,              // PDA bump seed
  total_flips: u64,      // Total games played
  total_won: u64,        // Games won by players
  total_lost: u64,       // Games lost by players
}
```

---

### Error Codes

| Code | Name | Message |
|------|------|---------|
| 6000 | InvalidBetAmount | "Invalid bet amount" |
| 6001 | InvalidSide | "Invalid side - must be 0 (heads) or 1 (tails)" |

---

## Frontend Services

### `walletService.ts`

#### `executeFlipTransaction`

Execute a coin flip on-chain.

```typescript
const result = await executeFlipTransaction(
  amount: number,        // SOL amount (e.g., 0.1)
  chosenSide: CoinSide,  // CoinSide.HEADS or CoinSide.TAILS
  chainConfig: ChainConfig,
  connection: Connection,
  wallet: { publicKey, signTransaction }
): Promise<FlipResult>
```

**Returns:**
```typescript
{
  id: string,
  timestamp: number,
  side: CoinSide,      // Outcome
  won: boolean,
  amount: number,
  txHash: string,
}
```

---

### Types

#### `ChainConfig`

```typescript
interface ChainConfig {
  networkName: string;      // "Solana Devnet"
  rpcUrl: string;           // "https://api.devnet.solana.com"
  programId: string;        // Your program ID
  vrfProgramId: string;     // VRF program (or "demo-mode")
  tokenMint: string;        // Token address
  treasuryWallet: string;   // Vault PDA
  feePercentage: number;    // House fee (0-100)
}
```

#### `ThemeConfig`

```typescript
interface ThemeConfig {
  backgroundImage: string;
  logoImage: string;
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
    headsScale: number;
    tailsScale: number;
  };
}
```

---

## PDA Derivation

The vault PDA is derived using:

```typescript
const [vaultPda, bump] = PublicKey.findProgramAddressSync(
  [Buffer.from("vault")],
  PROGRAM_ID
);
```

Seeds: `["vault"]`

---

## Transaction Flow

1. Player connects wallet
2. Player selects side and amount
3. Frontend builds `flip` instruction
4. Wallet signs transaction
5. Transaction sent to Solana
6. Program:
   - Transfers bet from player to vault
   - Generates random outcome
   - If win: transfers 2x from vault to player
   - Emits `FlipResult` event
7. Frontend parses logs for result
8. UI updates with outcome
