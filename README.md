# Solana Coin Flip dApp Template

A white-label, fully customizable coin flip dApp for Solana. Deploy your own branded coin flip game in minutes.

Created by **mattrick.sol**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Solana](https://img.shields.io/badge/Solana-devnet%20%7C%20mainnet-purple)

## ✨ Features

- 🎨 **Fully Customizable** - Colors, images, text, branding
- 🔗 **Real Blockchain** - Solana smart contract integration
- 👛 **Wallet Support** - Phantom, Solflare, Backpack, and more
- 📱 **Responsive** - Works on desktop and mobile
- ⚙️ **Dev Panel** - Live customization without code changes
- 🎲 **Provably Fair** - On-chain randomness
- 📊 **History** - Transaction tracking

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/solana-coinflip-template.git
cd solana-coinflip-template

# Install dependencies
npm install

# Run in demo mode
npm run dev
```

Visit `http://localhost:3000` - the app runs in demo mode with simulated flips.

## 📖 Documentation

- [Deployment Guide](./docs/DEPLOYMENT.md) - Deploy your own smart contract
- [Customization Guide](./docs/CUSTOMIZATION.md) - Theme and branding
- [API Reference](./docs/API.md) - Technical documentation

## 🎨 Customization

Click the ⚙️ gear icon to open the Dev Panel and customize:

- **Colors** - Primary, secondary, background
- **Coin Images** - Custom heads/tails graphics
- **Text** - Title, buttons, messages
- **Blockchain** - RPC endpoint, program ID

Or edit `App.tsx` directly for permanent changes.

## 🔧 Deployment

1. Deploy the Anchor smart contract (see [DEPLOYMENT.md](./docs/DEPLOYMENT.md))
2. Update `services/walletService.ts` with your program ID
3. Build and deploy: `npm run build`

## 📁 Project Structure

```
├── components/          # React components
│   ├── Coin.tsx        # Animated coin
│   ├── DevPanel.tsx    # Config panel
│   ├── DonateButton.tsx# Support creator
│   └── Navbar.tsx      # Navigation
├── contracts/          # Smart contract
│   └── coinflip.rs     # Anchor program
├── docs/               # Documentation
├── services/           # Business logic
└── App.tsx             # Main app
```

## 💝 Support

If you find this template useful, consider donating:

**mattrick.sol**

Or use the donate button in the app.

## 📄 License

MIT License - free for personal and commercial use.

## 🔗 Links

- [Solana Docs](https://docs.solana.com)
- [Anchor Framework](https://www.anchor-lang.com)
- [Wallet Adapter](https://github.com/solana-labs/wallet-adapter)
# solana-coinflip-template
