import "client-only";

import { useAuthStore } from "@/stores/auth-store";

import {
  useAccountWishlistStore,
} from "@/stores/account-wishlist-store";

import {
  ACCOUNT_WISHLIST_UI_ENABLED,
} from "@/lib/wishlist/account-config";

// ==========================================
// Lifecycle Configuration
// ==========================================

const CHANNEL_NAME =
  "techbazar-auth-lifecycle-v1";

const STORAGE_SIGNAL =
  "techbazar_auth_changed_v1";

const IDENTITY_OPERATIONS = new Set([
  "login",
  "logout",
  "logout-all",
  "reset-password",
  "verify-email",
]);

// ==========================================
// Global Authentication Lifecycle
// ==========================================

export function startAccountLifecycle(): () => void {
  let disposed = false;
  let refreshing = false;
  let pendingRefresh = false;

  let channel: BroadcastChannel | null = null;

  let expiryTimer:
    ReturnType<typeof setTimeout> | null = null;

  let previousCustomerId =
    useAuthStore.getState().customer?.id ?? null;

  // ========================================
  // Private Account State
  // ========================================

  function resetPrivateData(): void {
    useAccountWishlistStore
      .getState()
      .reset();
  }

  // ========================================
  // Session Expiration
  // ========================================

  function clearExpiryTimer(): void {
    if (expiryTimer !== null) {
      clearTimeout(expiryTimer);
      expiryTimer = null;
    }
  }

  function scheduleExpiry(): void {
    clearExpiryTimer();

    if (disposed) {
      return;
    }

    const auth =
      useAuthStore.getState();

    if (
      auth.status !== "authenticated" ||
      !auth.expiresAt
    ) {
      return;
    }

    const remaining =
      Date.parse(auth.expiresAt) - Date.now();

    if (
      !Number.isFinite(remaining) ||
      remaining <= 0
    ) {
      resetPrivateData();
      return;
    }

    expiryTimer = setTimeout(
      () => {
        resetPrivateData();
        requestRefresh();
      },
      Math.min(
        remaining + 100,
        2147483647,
      ),
    );
  }

  // ========================================
  // Queue Session Revalidation
  // ========================================

  function requestRefresh(): void {
    if (disposed) {
      return;
    }

    pendingRefresh = true;

    queueMicrotask(() => {
      if (!disposed) {
        void revalidate();
      }
    });
  }

  // ========================================
  // Synchronize Private Account Data
  // ========================================

  async function synchronizeAccountData():
    Promise<void> {

    if (disposed) {
      return;
    }

    const auth =
      useAuthStore.getState();

    if (
      auth.status !== "authenticated" ||
      auth.customer === null
    ) {
      resetPrivateData();
      return;
    }

    if (ACCOUNT_WISHLIST_UI_ENABLED) {
      await useAccountWishlistStore
        .getState()
        .initialize();
    } else {
      resetPrivateData();
    }

    if (!disposed) {
      scheduleExpiry();
    }
  }

  // ========================================
  // Authoritative Session Revalidation
  // ========================================

  async function revalidate():
    Promise<void> {

    if (
      disposed ||
      refreshing ||
      !pendingRefresh
    ) {
      return;
    }

    if (
      useAuthStore.getState().activeOperation !== null
    ) {
      return;
    }

    refreshing = true;
    pendingRefresh = false;

    resetPrivateData();
    clearExpiryTimer();

    try {
      const result =
        await useAuthStore
          .getState()
          .refresh();

      if (
        disposed ||
        !result.success ||
        pendingRefresh
      ) {
        return;
      }

      await synchronizeAccountData();
    } finally {
      refreshing = false;

      if (
        pendingRefresh &&
        !disposed
      ) {
        requestRefresh();
      }
    }
  }

  // ========================================
  // Broadcast Authentication Changes
  // ========================================

  function broadcast(): void {
    if (channel) {
      try {
        channel.postMessage({
          type: "session-changed",
        });

        return;
      } catch {
        // Fall back to storage events.
      }
    }

    try {
      window.localStorage.setItem(
        STORAGE_SIGNAL,
        crypto.randomUUID(),
      );
    } catch {
      // Visibility-based validation remains available.
    }
  }

  // ========================================
  // Cross-Tab Synchronization
  // ========================================

  function handleMessage(
    event: MessageEvent,
  ): void {
    if (
      event.data?.type === "session-changed"
    ) {
      resetPrivateData();
      requestRefresh();
    }
  }

  function handleStorage(
    event: StorageEvent,
  ): void {
    if (
      event.key === STORAGE_SIGNAL
    ) {
      resetPrivateData();
      requestRefresh();
    }
  }

  function handleVisibility(): void {
    if (
      document.visibilityState === "visible"
    ) {
      requestRefresh();
    }
  }

  // ========================================
  // Monitor Authentication Changes
  // ========================================

  const unsubscribe =
    useAuthStore.subscribe(
      (state, previous) => {

        if (disposed) {
          return;
        }

        const customerId =
          state.status === "authenticated"
            ? state.customer?.id ?? null
            : null;

        const operationStarted =
          state.activeOperation !== null &&
          previous.activeOperation !==
            state.activeOperation;

        const identityChanging =
          operationStarted &&
          IDENTITY_OPERATIONS.has(
            state.activeOperation ?? "",
          );

        if (
          identityChanging ||
          previousCustomerId !== customerId ||
          state.status === "error" ||
          state.status === "guest"
        ) {
          resetPrivateData();
          clearExpiryTimer();
        }

        previousCustomerId = customerId;

        const completedOperation =
          previous.activeOperation !== null &&
          state.activeOperation === null;

        if (!completedOperation) {
          return;
        }

        const identityChanged =
          IDENTITY_OPERATIONS.has(
            previous.activeOperation ?? "",
          );

        if (identityChanged) {
          broadcast();
          requestRefresh();
          return;
        }

        if (pendingRefresh) {
          requestRefresh();
          return;
        }

        if (
          previous.activeOperation === "session" &&
          !refreshing &&
          state.status === "authenticated"
        ) {
          requestRefresh();
        }
      },
    );

  // ========================================
  // Register Browser Listeners
  // ========================================

  if (
    typeof BroadcastChannel !== "undefined"
  ) {
    try {
      channel =
        new BroadcastChannel(CHANNEL_NAME);

      channel.addEventListener(
        "message",
        handleMessage,
      );
    } catch {
      channel = null;
    }
  }

  window.addEventListener(
    "storage",
    handleStorage,
  );

  document.addEventListener(
    "visibilitychange",
    handleVisibility,
  );

  requestRefresh();

  // ========================================
  // Cleanup
  // ========================================

  return () => {
    disposed = true;
    pendingRefresh = false;

    clearExpiryTimer();
    unsubscribe();

    if (channel) {
      channel.removeEventListener(
        "message",
        handleMessage,
      );

      channel.close();
    }

    window.removeEventListener(
      "storage",
      handleStorage,
    );

    document.removeEventListener(
      "visibilitychange",
      handleVisibility,
    );

    resetPrivateData();
  };
}