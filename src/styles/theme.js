// Defines the color palettes for light and dark themes using OKLCH.

const shared = {
  fonts: {
    main: 'system-ui, sans-serif',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
};

export const lightTheme = {
  ...shared,
  colors: {
    background: 'oklch(0.95 0.001 80)',   // #d4d3cc
    surface: 'oklch(0.85 0.03 90)',       // #b1b8c5
    primary: 'oklch(0.40 0.2 260)',       // #105494
    text: 'oklch(0.15 0.02 250)',          // #17202A
    textSecondary: 'oklch(0.40 0.03 250)', // #545e72
    border: 'oklch(0.38 0 0)',             // #545555
    success: 'oklch(0.75 0.18 150)',       // #2ECC71
    danger: 'oklch(0.60 0.20 20)',        // #E74C3C
    gold: 'oklch(0.80 0.20 85)',           // #F1C40F
    silver: 'oklch(0.35 0.02 220)',       // #95A5A6
    copper: 'oklch(0.60 0.08 75)',        // #B08D57
  },
};

export const darkTheme = {
  ...shared,
  colors: {
    background: 'oklch(0.24 0.03 250)',    // #1C2833
    surface: 'oklch(0.3 0.04 250)',       // #283747
    primary: 'oklch(0.60 0.1 250)',       // #5DADE2
    text: 'oklch(0.99 0.0 0)',             // #FDFEFE
    textSecondary: 'oklch(0.75 0.01 220)', // #AAB7B8
    border: 'oklch(0.42 0.03 240)',        // #566573
    success: 'oklch(0.60 0.20 150)',       // #28B463
    danger: 'oklch(0.60 0.20 30)',        // #C0392B
    gold: 'oklch(0.80 0.20 85)',           // #F1C40F
    silver: 'oklch(0.68 0.02 220)',       // #95A5A6
    copper: 'oklch(0.60 0.08 75)',        // #B08D57
  },
};