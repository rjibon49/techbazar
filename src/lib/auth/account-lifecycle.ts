import "client-only";

import {
  useAuthStore,
} from "@/stores/auth-store";

import {
  useAccountWishlistStore,
} from "@/stores/account-wishlist-store";

// ==========================================
// Lifecycle Configuration
// ==========================================

const CHANNEL_NAME =
  "techbazar-auth-lifecycle-v1";

const STORAGE_SIGNAL =
  "techbazar_auth_changed_v1";

// ==========================================
// Account Lifecycle
// ==========================================

export function startAccountLifecycle():
  () => void {

  let disposed = false;

  let refreshing = false;

  let pendingRefresh = false;

  let channel:
    BroadcastChannel | null = null;

  let expiryTimer:
    ReturnType<typeof setTimeout> | null =
      null;

  let previousCustomerId =
    useAuthStore.getState()
      .customer?.id ?? null;

  function resetPrivateData(): void {
    useAccountWishlistStore
      .getState()
      .reset();
  }

  // ========================================
  // Authentication Expiration
  // ========================================

  function clearExpiryTimer(): void {
    if (expiryTimer !== null) {
      clearTimeout(expiryTimer);

      expiryTimer = null;
    }
  }

  function scheduleExpiry(): void {
    clearExpiryTimer();

    const auth =
      useAuthStore.getState();

    if (
      auth.status !== "authenticated" ||
      !auth.expiresAt
    ) {
      return;
    }

    const remaining =
      Date.parse(auth.expiresAt) -
      Date.now();

    if (!Number.isFinite(remaining)) {
      return;
    }

    if (remaining <= 0) {
      resetPrivateData();
      return;
    }

    expiryTimer = setTimeout(
      () => {
        resetPrivateData();

        void revalidate();
      },

      Math.min(
        remaining + 100,
        2147483647,
      ),
    );
  }

  // ========================================
  // Authoritative Session Revalidation
  // ========================================

  async function revalidate():
    Promise<void> {

    if (disposed) {
      return;
    }

    if (
      refreshing ||
      useAuthStore.getState()
        .activeOperation !== null
    ) {
      pendingRefresh = true;

      return;
    }

    refreshing = true;

    pendingRefresh = false;

    resetPrivateData();

    try {
      const result =
        await useAuthStore
          .getState()
          .refresh();

      if (
        disposed ||
        !result.success
      ) {
        return;
      }

      const auth =
        useAuthStore.getState();

      if (
        auth.status === "authenticated" &&
        auth.customer !== null
      ) {
        await useAccountWishlistStore
          .getState()
          .initialize();
      }

      if (!disposed) {
        scheduleExpiry();
      }
    } finally {
      refreshing = false;

      if (
        pendingRefresh &&
        !disposed &&
        useAuthStore.getState()
          .activeOperation === null
      ) {
        void revalidate();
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
        // Fall back to a storage signal.
      }
    }

    try {
      window.localStorage.setItem(
        STORAGE_SIGNAL,

        crypto.randomUUID(),
      );
    } catch {
      // Visibility-based revalidation
      // remains available.
    }
  }

  // ========================================
  // Cross-Tab Handlers
  // ========================================

  function handleMessage(
    event: MessageEvent,
  ): void {
    if (
      event.data?.type ===
      "session-changed"
    ) {
      resetPrivateData();

      void revalidate();
    }
  }

  function handleStorage(
    event: StorageEvent,
  ): void {
    if (
      event.key === STORAGE_SIGNAL
    ) {
      resetPrivateData();

      void revalidate();
    }
  }

  function handleVisibility(): void {
    if (
      document.visibilityState ===
      "visible"
    ) {
      void revalidate();
    }
  }

  // ========================================
  // Authentication Subscription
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
          previous.activeOperation !==
            state.activeOperation &&

          state.activeOperation !== null;

        const changingIdentity =
          operationStarted &&
          (
            state.activeOperation === "login" ||
            state.activeOperation === "logout" ||
            state.activeOperation === "logout-all" ||
            state.activeOperation === "reset-password" ||
            state.activeOperation === "verify-email"
          );

        if (
          changingIdentity ||
          customerId !== previousCustomerId ||
          state.status === "error" ||
          state.status === "guest"
        ) {
          resetPrivateData();

          clearExpiryTimer();
        }

        previousCustomerId =
          customerId;

        const completedOperation =
          previous.activeOperation !== null &&
          state.activeOperation === null;

        if (!completedOperation) {
          return;
        }

        const identityMutation =
          previous.activeOperation === "login" ||
          previous.activeOperation === "logout" ||
          previous.activeOperation === "logout-all" ||
          previous.activeOperation === "reset-password" ||
          previous.activeOperation === "verify-email";

        if (identityMutation) {
          broadcast();

          void revalidate();

          return;
        }

        if (
          pendingRefresh &&
          !refreshing
        ) {
          void revalidate();
        }
      },
    );

  // ========================================
  // Register Listeners
  // ========================================

  if (
    typeof BroadcastChannel !==
    "undefined"
  ) {
    try {
      channel =
        new BroadcastChannel(
          CHANNEL_NAME,
        );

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

  void revalidate();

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