"use client";

import { create } from "zustand";

import {
  getAccountWishlist,
  mutateAccountWishlist,
  AccountWishlistClientError,
} from "@/lib/wishlist/account-client";

import type {
  AccountWishlistAction,
  AccountWishlistGatewayResponse,
} from "@/lib/wishlist/account-schemas";

import {
  useAuthStore,
} from "./auth-store";

// ==========================================
// Account Wishlist Types
// ==========================================

type AccountWishlistStatus =
  | "idle"
  | "loading"
  | "ready"
  | "error";

type WishlistIntent =
  | {
      action: "add";
      productId: number;
    }
  | {
      action: "remove";
      productId: number;
    }
  | {
      action: "clear";
    }
  | {
      action: "merge";
      productIds: number[];
    };

export type AccountWishlistResult =
  | {
      success: true;
    }
  | {
      success: false;
      code: string;
    };

// ==========================================
// Account Wishlist State
// ==========================================

interface AccountWishlistState {
  ownerId: number | null;

  wishlist:
    AccountWishlistGatewayResponse | null;

  status: AccountWishlistStatus;

  busy: boolean;

  errorCode: string | null;

  initialize:
    () => Promise<AccountWishlistResult>;

  refresh:
    () => Promise<AccountWishlistResult>;

  execute: (
    intent: WishlistIntent,
  ) => Promise<AccountWishlistResult>;

  reset: () => void;
}

// ==========================================
// Common Operation Result
// ==========================================

const SUCCESS: AccountWishlistResult = {
  success: true,
};

function failure(
  code: string,
): AccountWishlistResult {
  return {
    success: false,

    code,
  };
}

// ==========================================
// Authentication Context
// ==========================================

function currentCustomerId():
  number | null {

  const auth =
    useAuthStore.getState();

  if (
    !auth.initialized ||

    auth.status !== "authenticated" ||

    auth.customer === null ||

    auth.activeOperation !== null
  ) {
    return null;
  }

  return auth.customer.id;
}

// ==========================================
// Resolve Safe Error Code
// ==========================================

function resolveErrorCode(
  error: unknown,
): string {
  return error instanceof
    AccountWishlistClientError

    ? error.code

    : "AUTH_UNAVAILABLE";
}

// ==========================================
// Validate Account Wishlist Ownership
// ==========================================

function assertWishlistOwnership(
  wishlist: AccountWishlistGatewayResponse,

  expectedOwnerId: number,
): void {
  if (
    wishlist.ownerId !==
    expectedOwnerId
  ) {
    throw new AccountWishlistClientError(
      409,

      "ACCOUNT_DATA_CONFLICT",
    );
  }
}

// ==========================================
// Build Account Wishlist Action
// ==========================================

function buildWishlistAction(
  intent: WishlistIntent,

  scope: string,
): AccountWishlistAction {
  switch (intent.action) {
    case "add":
      return {
        action: "add",

        productId:
          intent.productId,

        scope,
      };

    case "remove":
      return {
        action: "remove",

        productId:
          intent.productId,

        scope,
      };

    case "clear":
      return {
        action: "clear",

        scope,
      };

    case "merge":
      return {
        action: "merge",

        productIds:
          intent.productIds,

        scope,
      };
  }
}

// ==========================================
// Default Private Wishlist State
// ==========================================

const DEFAULT_STATE = {
  ownerId: null,

  wishlist: null,

  status: "idle" as const,

  busy: false,

  errorCode: null,
};

// ==========================================
// Account Wishlist Store
// ==========================================

export const useAccountWishlistStore =
  create<AccountWishlistState>()(
    (set, get) => {

      // Invalidates asynchronous operations
      // belonging to a previous account
      // or authentication context.

      let generation = 0;

      // ====================================
      // Validate Active Operation
      // ====================================

      function active(
        operationGeneration: number,

        ownerId: number,
      ): boolean {
        return (
          generation ===
            operationGeneration &&

          currentCustomerId() ===
            ownerId &&

          get().ownerId ===
            ownerId
        );
      }

      // ====================================
      // Complete Active Operation
      // ====================================

      function finishOperation(
        operationGeneration: number,

        ownerId: number,
      ): void {

        // A newer operation or reset
        // already replaced this context.

        if (
          generation !==
          operationGeneration
        ) {
          return;
        }

        // The authentication context
        // may have changed while the
        // request was in progress.

        if (
          currentCustomerId() !==
            ownerId ||

          get().ownerId !==
            ownerId
        ) {
          generation += 1;

          set(DEFAULT_STATE);

          return;
        }

        set({
          busy: false,
        });
      }

      return {
        ...DEFAULT_STATE,

        // ==================================
        // Reset Private Account State
        // ==================================

        reset: () => {
          generation += 1;

          set(DEFAULT_STATE);
        },

        // ==================================
        // Initialize Account Wishlist
        // ==================================

        initialize: async () => {
          const ownerId =
            currentCustomerId();

          if (ownerId === null) {
            get().reset();

            return failure(
              "AUTH_REQUIRED",
            );
          }

          const current =
            get();

          // Discard any private state
          // belonging to another customer.

          if (
            current.ownerId !== null &&

            current.ownerId !== ownerId
          ) {
            get().reset();
          }

          const latest =
            get();

          if (latest.busy) {
            return failure(
              "AUTH_BUSY",
            );
          }

          if (
            latest.ownerId === ownerId &&

            latest.status === "ready" &&

            latest.wishlist !== null &&

            latest.wishlist.ownerId ===
              ownerId
          ) {
            return SUCCESS;
          }

          return get().refresh();
        },

        // ==================================
        // Refresh Authoritative Wishlist
        // ==================================

        refresh: async () => {
          const ownerId =
            currentCustomerId();

          if (ownerId === null) {
            get().reset();

            return failure(
              "AUTH_REQUIRED",
            );
          }

          const current =
            get();

          // Never reuse a previous
          // customer's private state.

          if (
            current.ownerId !== null &&

            current.ownerId !== ownerId
          ) {
            get().reset();
          }

          if (get().busy) {
            return failure(
              "AUTH_BUSY",
            );
          }

          const operationGeneration =
            ++generation;

          set({
            ownerId,

            wishlist: null,

            status: "loading",

            busy: true,

            errorCode: null,
          });

          try {
            const wishlist =
              await getAccountWishlist();

            // Ignore outdated responses.

            if (
              !active(
                operationGeneration,

                ownerId,
              )
            ) {
              return failure(
                "SESSION_EXPIRED",
              );
            }

            // Verify that the server
            // returned the expected
            // authenticated customer's data.

            assertWishlistOwnership(
              wishlist,

              ownerId,
            );

            set({
              wishlist,

              status: "ready",

              errorCode: null,
            });

            return SUCCESS;

          } catch (error) {
            const code =
              resolveErrorCode(
                error,
              );

            if (
              active(
                operationGeneration,

                ownerId,
              )
            ) {
              set({
                wishlist: null,

                status: "error",

                errorCode: code,
              });
            }

            return failure(code);

          } finally {
            finishOperation(
              operationGeneration,

              ownerId,
            );
          }
        },

        // ==================================
        // Execute Account Wishlist Mutation
        // ==================================

        execute: async (intent) => {
          const ownerId =
            currentCustomerId();

          if (ownerId === null) {
            get().reset();

            return failure(
              "AUTH_REQUIRED",
            );
          }

          const current =
            get();

          // Reject a stale customer context.

          if (
            current.ownerId !==
            ownerId
          ) {
            get().reset();

            return failure(
              "ACCOUNT_DATA_CONFLICT",
            );
          }

          if (current.busy) {
            return failure(
              "AUTH_BUSY",
            );
          }

          if (
            current.wishlist === null ||

            current.status !== "ready"
          ) {
            return failure(
              "AUTH_UNAVAILABLE",
            );
          }

          // Validate ownership before
          // sending any mutation request.

          if (
            current.wishlist.ownerId !==
            ownerId
          ) {
            get().reset();

            return failure(
              "ACCOUNT_DATA_CONFLICT",
            );
          }

          const operationGeneration =
            ++generation;

          const input =
            buildWishlistAction(
              intent,

              current.wishlist.scope,
            );

          set({
            busy: true,

            errorCode: null,
          });

          try {
            const wishlist =
              await mutateAccountWishlist(
                input,
              );

            // Ignore responses belonging
            // to a previous account context.

            if (
              !active(
                operationGeneration,

                ownerId,
              )
            ) {
              return failure(
                "SESSION_EXPIRED",
              );
            }

            // Verify server-side ownership
            // after the mutation completes.

            assertWishlistOwnership(
              wishlist,

              ownerId,
            );

            set({
              wishlist,

              status: "ready",

              errorCode: null,
            });

            return SUCCESS;

          } catch (error) {
            const code =
              resolveErrorCode(
                error,
              );

            if (
              active(
                operationGeneration,

                ownerId,
              )
            ) {
              // The mutation may have
              // committed before a timeout.
              //
              // Discard the stale snapshot
              // and require a fresh read.
              //
              // Never automatically replay
              // a failed mutation.

              set({
                wishlist: null,

                status: "error",

                errorCode: code,
              });
            }

            return failure(code);

          } finally {
            finishOperation(
              operationGeneration,

              ownerId,
            );
          }
        },
      };
    },
  );

// ==========================================
// Account Wishlist Selectors
// ==========================================

export const selectAccountWishlistItems = (
  state: AccountWishlistState,
) => state.wishlist?.items;

export const selectAccountWishlistCount = (
  state: AccountWishlistState,
): number =>
  state.wishlist?.items.length ?? 0;

export const selectAccountWishlistBusy = (
  state: AccountWishlistState,
): boolean =>
  state.busy;

export const selectAccountWishlistReady = (
  state: AccountWishlistState,
): boolean =>
  state.status === "ready" &&

  state.wishlist !== null &&

  state.ownerId !== null &&

  state.wishlist.ownerId ===
    state.ownerId;
