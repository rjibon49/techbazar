export const designConfig = {
  colors: {
    primary: "#2563eb",

    secondary: "#111827",

    background: "#f8fafc",

    foreground: "#111827",

    surface: "#ffffff",

    muted: "#64748b",

    border: "#e2e8f0",

    success: "#16a34a",

    danger: "#dc2626",

    warning: "#d97706",
  },

  typography: {
    fontFamily:
      "Arial, Helvetica, sans-serif",

    fontSize: {
      xs: "12px",
      sm: "14px",
      base: "16px",
      lg: "18px",
      xl: "20px",
      "2xl": "24px",
      "3xl": "30px",
      "4xl": "36px",
    },
  },

  container: {
    narrow: "960px",

    default: "1440px",

    wide: "1600px",
  },

  radius: {
    small: "4px",

    medium: "6px",

    large: "10px",

    extraLarge: "16px",
  },

  layout: {
    headerHeight: 80,

    mobileHeaderHeight: 64,

    categorySidebarWidth: 260,

    cartDrawerWidth: 420,
  },

  product: {
    desktopColumns: 6,

    tabletColumns: 3,

    mobileColumns: 2,
  },

  animation: {
    fast: 150,

    normal: 200,

    slow: 300,
  },
} as const;