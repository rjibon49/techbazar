"use client";

import { useEffect } from "react";

import {
  startAccountLifecycle,
} from "@/lib/auth/account-lifecycle";

// ==========================================
// Global Authentication Lifecycle
// ==========================================

export default function AccountLifecycleInitializer() {
  useEffect(() => {
    return startAccountLifecycle();
  }, []);

  return null;
}