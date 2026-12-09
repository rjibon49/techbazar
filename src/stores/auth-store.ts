"use client";

import { create } from "zustand";

import {
  AuthClientError,
  getCustomerSession,
  loginCustomer,
  registerCustomer,
  logoutCustomer,
  logoutAllCustomerDevices,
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
  | "logout-all";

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

  login:
    (
      input: LoginInput,
    ) => Promise<AuthOperationResult>;

  register:
    (
      input: RegisterInput,
    ) => Promise<AuthOperationResult>;

  logout:
    () => Promise<AuthOperationResult>;

  logoutAll:
    () => Promise<AuthOperationResult>;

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
