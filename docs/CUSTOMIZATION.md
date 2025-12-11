# Customization Guide

Make this dApp your own with full branding control.

## Quick Customization (Dev Panel)

The easiest way to customize is using the built-in Dev Panel:

1. Run `npm run dev`
2. Click the ⚙️ gear icon (bottom-right)
3. Adjust settings in real-time
4. Copy your preferred values to code for persistence

## Theme Configuration

### Colors

Edit `DEFAULT_THEME` in `App.tsx`:

```typescript
const DEFAULT_THEME: ThemeConfig = {
  colors: {
    primary: "#3b82f6",      // Main accent (buttons, highlights)
    secondary: "#8b5cf6",    // Secondary accent (gradients)
    background: "#0f172a",   // Page background
    cardBackground: "#1e293b", // Card/panel backgrounds
    text: "#f8fafc",         // Text color
  },
  // ...
};
```

### Popular Color Schemes

**Neon Green (Crypto vibes)**
```typescript
colors: {
  primary: "#22c55e",
  secondary: "#10b981",
  background: "#020617",
  cardBackground: "#0f172a",
  text: "#f0fdf4",
}
```

**Gold & Black (Casino)**
```typescript
colors: {
  primary: "#fbbf24",
  secondary: "#f59e0b",
  background: "#0c0a09",
  cardBackground: "#1c1917",
  text: "#fef3c7",
}
```

**Purple Haze**
```typescript
colors: {
  primary: "#a855f7",
  secondary: "#ec4899",
  background: "#0f0720",
  cardBackground: "#1e1033",
  text: "#faf5ff",
}
```

## Coin Images

### Using URLs

```typescript
coin: {
  headsImage: "https://your-domain.com/heads.png",
  tailsImage: "https://your-domain.com/tails.png",
  headsColor: "#fbbf24",  // Fallback if image fails
  tailsColor: "#94a3b8",
  headsScale: 1.0,        // Resize: 0.5 = 50%, 2.0 = 200%
  tailsScale: 1.0,
}
```

### Image Requirements

- **Format**: PNG or WebP with transparency recommended
- **Size**: 512x512px minimum for crisp display
- **Shape**: Circular images work best
- **File size**: Under 500KB for fast loading

### Using Local Images

1. Place images in `public/` folder
2. Reference with absolute path:

```typescript
headsImage: "/coin-heads.png",
tailsImage: "/coin-tails.png",
```

## Text & Branding

```typescript
texts: {
  title: "YOUR BRAND",        // Main title
  subtitle: "FLIP",           // Subtitle
  connectBtn: "Connect Wallet",
  flipBtn: "FLIP COIN",
  flippingBtn: "Flipping...",
  winMessage: "YOU WIN!",
  loseMessage: "YOU LOSE",
  currency: "SOL",            // Currency display name
  oracleName: "🎲 Oracle",    // Commentary prefix (if using AI)
}
```

## Background

### Solid Color
```typescript
backgroundImage: "",  // Empty = use colors.background
```

### Image Background
```typescript
backgroundImage: "https://your-domain.com/bg.jpg",
```

### Gradient (via CSS)

Edit `index.css`:
```css
body {
  background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
}
```

## Logo

```typescript
logoImage: "https://your-domain.com/logo.png",
// Or leave empty to use first letter of title
logoImage: "",
```

## Advanced Customization

### Custom Fonts

Edit `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Your+Font:wght@400;700&display=swap" rel="stylesheet">
```

Edit `index.css`:
```css
body {
  font-family: 'Your Font', sans-serif;
}
```

### Custom Animations

The coin flip animation is in `components/Coin.tsx`. Key parameters:

```typescript
// Spin duration during flip
const duration = 20000; // ms

// Landing animation
setTransition('transform 2.5s cubic-bezier(0.2, 0.8, 0.2, 1)');
```

### Adding Sound Effects

```typescript
// In App.tsx handleFlip function
const playSound = (won: boolean) => {
  const audio = new Audio(won ? '/win.mp3' : '/lose.mp3');
  audio.play();
};
```

## Removing Dev Panel for Production

If you don't want users to access the Dev Panel:

1. Remove from `App.tsx`:
```typescript
// Delete this line
import DevPanel from "./components/DevPanel";

// Delete this component
<DevPanel ... />
```

2. Or hide the toggle button in `components/DevPanel.tsx`:
```typescript
// Add condition
{process.env.NODE_ENV === 'development' && (
  <button onClick={() => setIsOpen(!isOpen)} ...>
```

## White-Label Checklist

- [ ] Update `title` and `subtitle`
- [ ] Set brand colors
- [ ] Add custom coin images
- [ ] Add logo
- [ ] Update `index.html` title and meta tags
- [ ] Add favicon (`public/favicon.ico`)
- [ ] Update currency name if using custom token
- [ ] Remove or hide Dev Panel
- [ ] Add your own analytics (optional)
