"use client";

import { useEffect } from "react";

import {
  startAccountLifecycle,
} from "@/lib/auth/account-lifecycle";

import {
  AUTH_UI_CONFIG,
} from "@/lib/auth/ui-config";

import {
  ACCOUNT_WISHLIST_UI_ENABLED,
} from "@/lib/wishlist/account-config";

import {
  useAuthStore,
} from "@/stores/auth-store";

export default function AccountLifecycleInitializer() {
  useEffect(() => {
    if (
      ACCOUNT_WISHLIST_UI_ENABLED
    ) {
      return startAccountLifecycle();
    }

    if (
      !AUTH_UI_CONFIG.loginEnabled
    ) {
      return;
    }

    void useAuthStore
      .getState()
      .initialize();

    function handleVisibility() {
      if (
        document.visibilityState ===
          "visible" &&

        useAuthStore.getState()
          .activeOperation === null
      ) {
        void useAuthStore
          .getState()
          .refresh();
      }
    }

    document.addEventListener(
      "visibilitychange",

      handleVisibility,
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",

        handleVisibility,
      );
    };
  }, []);

  return null;
}