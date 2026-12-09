// ==========================================
// TechBazar Authentication Configuration
// ==========================================

const SECOND = 1;

const MINUTE = 60 * SECOND;

const HOUR = 60 * MINUTE;

const DAY = 24 * HOUR;

// ==========================================
// Authentication Policy
// ==========================================

export const AUTH_CONFIG = {
  cookie: {
    name: "techbazar_auth_session",

    productionName: "__Host-techbazar_auth_session",

    path: "/",

    sameSite: "lax",
  },

  session: {
    tokenBytes: 32,

    normalMaxAge: DAY,

    rememberMaxAge: 7 * DAY,

    normalIdleTimeout: 2 * HOUR,

    rememberIdleTimeout: DAY,
  },

  password: {
    minimumLength: 15,

    maximumLength: 128,
  },

  verification: {
    codeLength: 6,

    expiresIn: 15 * MINUTE,

    maximumAttempts: 5,

    resendCooldown: MINUTE,
  },

  passwordReset: {
    tokenBytes: 32,

    expiresIn: 30 * MINUTE,
  },

  rateLimit: {
    login: {
      maximumAttempts: 5,

      windowSeconds: 15 * MINUTE,
    },

    registration: {
      maximumAttempts: 5,

      windowSeconds: HOUR,
    },

    passwordReset: {
      maximumAttempts: 3,

      windowSeconds: HOUR,
    },
  },

  request: {
    maximumBodyBytes: 16384,

    upstreamTimeoutMs: 15000,

    clientTimeoutMs: 35000,
  },
} as const;