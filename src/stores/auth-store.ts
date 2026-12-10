"use client";

import { create } from "zustand";

import {
  AuthClientError,

  getCustomerSession,

  loginCustomer,
  registerCustomer,

  logoutCustomer,
  logoutAllCustomerDevices,

  verifyCustomerEmail,
  resendCustomerVerification,

  forgotCustomerPassword,
  resetCustomerPassword,
} from "@/lib/auth/client";

import {
  AUTH_ERRORS,
  type AuthErrorCode,
} from "@/lib/auth/errors";

import type {
  Customer,

  LoginInput,
  RegisterInput,

  AuthSessionResponse,

  VerifyEmailInput,
  ResendVerificationInput,

  ForgotPasswordInput,
  ResetPasswordInput,
} from "@/lib/auth/schemas";

// ==========================================
// Authentication State Types
// ==========================================

export type AuthStatus =
  | "idle"
  | "loading"
  | "guest"
  | "authenticated"
  | "error";

export type AuthOperation =
  | "session"
  | "login"
  | "register"
  | "logout"
  | "logout-all"
  | "verify-email"
  | "resend-verification"
  | "forgot-password"
  | "reset-password";

export type AuthOperationResult =
  | {
      success: true;
    }
  | {
      success: false;

      code:
        | AuthErrorCode
        | "AUTH_BUSY";

      message: string;
    };

// ==========================================
// Authentication Store Interface
// ==========================================

interface AuthState {
  customer: Customer | null;

  expiresAt: string | null;

  status: AuthStatus;

  initialized: boolean;

  activeOperation:
    AuthOperation | null;

  error: string | null;

  errorCode: AuthErrorCode | null;

  initialize:
    () => Promise<AuthOperationResult>;

  refresh:
    () => Promise<AuthOperationResult>;

  login: (
    input: LoginInput,
  ) => Promise<AuthOperationResult>;

  register: (
    input: RegisterInput,
  ) => Promise<AuthOperationResult>;

  logout:
    () => Promise<AuthOperationResult>;

  logoutAll:
    () => Promise<AuthOperationResult>;

  verifyEmail: (
    input: VerifyEmailInput,
  ) => Promise<AuthOperationResult>;

  resendVerification: (
    input: ResendVerificationInput,
  ) => Promise<AuthOperationResult>;

  forgotPassword: (
    input: ForgotPasswordInput,
  ) => Promise<AuthOperationResult>;

  resetPassword: (
    input: ResetPasswordInput,
  ) => Promise<AuthOperationResult>;

  clearError: () => void;
}

// ==========================================
// Common Operation Results
// ==========================================

const SUCCESS: AuthOperationResult = {
  success: true,
};

function busyResult(): AuthOperationResult {
  return {
    success: false,

    code: "AUTH_BUSY",

    message:
      "Another authentication operation is in progress.",
  };
}

// ==========================================
// Resolve Safe Authentication Error
// ==========================================

function resolveError(
  error: unknown,
): {
  code: AuthErrorCode;
  message: string;
} {
  const code =
    error instanceof AuthClientError
      ? error.code
      : "AUTH_UNAVAILABLE";

  return {
    code,

    message:
      AUTH_ERRORS[code].message,
  };
}

// ==========================================
// Convert Server Session to Store State
// ==========================================

function sessionState(
  session: AuthSessionResponse,
) {
  if (session.authenticated) {
    return {
      customer: session.customer,

      expiresAt: session.expiresAt,

      status:
        "authenticated" as const,

      initialized: true,

      error: null,

      errorCode: null,
    };
  }

  return {
    customer: null,

    expiresAt: null,

    status: "guest" as const,

    initialized: true,

    error: null,

    errorCode: null,
  };
}

// ==========================================
// Guest Authentication State
// ==========================================

const GUEST_STATE = {
  customer: null,

  expiresAt: null,

  status: "guest" as const,

  initialized: true,

  error: null,

  errorCode: null,
};

// ==========================================
// Shared Verification and Recovery Operation
// ==========================================

async function runRecoveryOperation(
  operation: AuthOperation,

  execute: () => Promise<unknown>,

  set: (state: Partial<AuthState>) => void,

  get: () => AuthState,

  reconcileSession = false,
): Promise<AuthOperationResult> {
  if (
    get().activeOperation !== null
  ) {
    return busyResult();
  }

  set({
    activeOperation: operation,

    error: null,

    errorCode: null,
  });

  try {
    await execute();

    // Verification or password reset may
    // invalidate an existing session.

    if (reconcileSession) {
      try {
        const session =
          await getCustomerSession();

        set(
          sessionState(session),
        );
      } catch {
        // The recovery operation succeeded,
        // but the current session state
        // could not be confirmed.

        set({
          customer: null,

          expiresAt: null,

          status: "error",

          initialized: false,
        });
      }
    }

    return SUCCESS;
  } catch (error) {
    const failure =
      resolveError(error);

    // A network failure may occur after
    // the server changed the password.

    if (reconcileSession) {
      try {
        const session =
          await getCustomerSession();

        set(
          sessionState(session),
        );
      } catch {
        set({
          customer: null,

          expiresAt: null,

          status: "error",

          initialized: false,
        });
      }
    }

    set({
      error: failure.message,

      errorCode: failure.code,
    });

    return {
      success: false,

      ...failure,
    };
  } finally {
    set({
      activeOperation: null,
    });
  }
}

// ==========================================
// Authentication Store
// ==========================================

export const useAuthStore =
  create<AuthState>()(
    (set, get) => ({
      customer: null,

      expiresAt: null,

      status: "idle",

      initialized: false,

      activeOperation: null,

      error: null,

      errorCode: null,

      // ====================================
      // Initialize Customer Session
      // ====================================

      initialize: async () => {
        if (
          get().activeOperation !== null
        ) {
          return busyResult();
        }

        if (get().initialized) {
          return SUCCESS;
        }

        return get().refresh();
      },

      // ====================================
      // Refresh Server Session
      // ====================================

      refresh: async () => {
        if (
          get().activeOperation !== null
        ) {
          return busyResult();
        }

        set({
          activeOperation: "session",

          status: "loading",

          error: null,

          errorCode: null,
        });

        try {
          const session =
            await getCustomerSession();

          set(
            sessionState(session),
          );

          return SUCCESS;
        } catch (error) {
          const failure =
            resolveError(error);

          // Authentication is unconfirmed
          // during an upstream failure.

          set({
            customer: null,

            expiresAt: null,

            status: "error",

            initialized: false,

            error: failure.message,

            errorCode: failure.code,
          });

          return {
            success: false,

            ...failure,
          };
        } finally {
          set({
            activeOperation: null,
          });
        }
      },

      // ====================================
      // Customer Login
      // ====================================

      login: async (input) => {
        if (
          get().activeOperation !== null
        ) {
          return busyResult();
        }

        set({
          activeOperation: "login",

          error: null,

          errorCode: null,
        });

        try {
          const session =
            await loginCustomer(input);

          set(
            sessionState(session),
          );

          return SUCCESS;
        } catch (error) {
          const failure =
            resolveError(error);

          // The server may have changed the
          // browser session before a timeout.
          // Reconcile with the authoritative API.

          try {
            const session =
              await getCustomerSession();

            set(
              sessionState(session),
            );
          } catch {
            set({
              customer: null,

              expiresAt: null,

              status: "error",

              initialized: false,
            });
          }

          set({
            error: failure.message,

            errorCode: failure.code,
          });

          return {
            success: false,

            ...failure,
          };
        } finally {
          set({
            activeOperation: null,
          });
        }
      },

      // ====================================
      // Customer Registration
      // ====================================

      register: async (input) => {
        if (
          get().activeOperation !== null
        ) {
          return busyResult();
        }

        set({
          activeOperation: "register",

          error: null,

          errorCode: null,
        });

        try {
          await registerCustomer(input);

          // Registration does not create
          // an authenticated session.

          return SUCCESS;
        } catch (error) {
          const failure =
            resolveError(error);

          set({
            error: failure.message,

            errorCode: failure.code,
          });

          return {
            success: false,

            ...failure,
          };
        } finally {
          set({
            activeOperation: null,
          });
        }
      },

      // ====================================
      // Customer Logout
      // ====================================

      logout: async () => {
        if (
          get().activeOperation !== null
        ) {
          return busyResult();
        }

        set({
          activeOperation: "logout",

          error: null,

          errorCode: null,
        });

        try {
          await logoutCustomer();

          set(GUEST_STATE);

          return SUCCESS;
        } catch (error) {
          const failure =
            resolveError(error);

          try {
            const session =
              await getCustomerSession();

            set(
              sessionState(session),
            );
          } catch {
            set({
              customer: null,

              expiresAt: null,

              initialized: false,

              status: "error",
            });
          }

          set({
            error: failure.message,

            errorCode: failure.code,
          });

          return {
            success: false,

            ...failure,
          };
        } finally {
          set({
            activeOperation: null,
          });
        }
      },

      // ====================================
      // Logout All Devices
      // ====================================

      logoutAll: async () => {
        if (
          get().activeOperation !== null
        ) {
          return busyResult();
        }

        set({
          activeOperation: "logout-all",

          error: null,

          errorCode: null,
        });

        try {
          await logoutAllCustomerDevices();

          set(GUEST_STATE);

          return SUCCESS;
        } catch (error) {
          const failure =
            resolveError(error);

          try {
            const session =
              await getCustomerSession();

            set(
              sessionState(session),
            );
          } catch {
            set({
              customer: null,

              expiresAt: null,

              initialized: false,

              status: "error",
            });
          }

          set({
            error: failure.message,

            errorCode: failure.code,
          });

          return {
            success: false,

            ...failure,
          };
        } finally {
          set({
            activeOperation: null,
          });
        }
      },

      // ====================================
      // Verify Customer Email
      // ====================================

      verifyEmail: async (input) => {
        return runRecoveryOperation(
          "verify-email",

          () => verifyCustomerEmail(input),

          set,

          get,

          true,
        );
      },

      // ====================================
      // Resend Verification Code
      // ====================================

      resendVerification: async (input) => {
        return runRecoveryOperation(
          "resend-verification",

          () => resendCustomerVerification(input),

          set,

          get,
        );
      },

      // ====================================
      // Request Password Reset
      // ====================================

      forgotPassword: async (input) => {
        return runRecoveryOperation(
          "forgot-password",

          () => forgotCustomerPassword(input),

          set,

          get,
        );
      },

      // ====================================
      // Reset Customer Password
      // ====================================

      resetPassword: async (input) => {
        return runRecoveryOperation(
          "reset-password",

          () => resetCustomerPassword(input),

          set,

          get,

          true,
        );
      },

      // ====================================
      // Clear Authentication Error
      // ====================================

      clearError: () => {
        set({
          error: null,

          errorCode: null,
        });
      },
    }),
  );

// ==========================================
// Authentication Selectors
// ==========================================

export const selectIsAuthenticated = (
  state: AuthState,
): boolean =>
  state.status === "authenticated" &&
  state.customer !== null;

export const selectAuthIsBusy = (
  state: AuthState,
): boolean =>
  state.activeOperation !== null ||
  state.status === "loading";

export const selectAuthCustomer = (
  state: AuthState,
): Customer | null =>
  state.customer;

export const selectAuthInitialized = (
  state: AuthState,
): boolean =>
  state.initialized;
