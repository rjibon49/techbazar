"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import type { CheckoutDraft } from "./draft-schemas";
import { loadUnifiedDraft, saveUnifiedDraft, type UnifiedDraft } from "./unified-draft-client";

export interface InitialCheckoutDraft {
  record: UnifiedDraft | null;
  error: string | null;
}

function identityMatches(ownerId: number | null): boolean {
  const auth = useAuthStore.getState();
  if (!auth.initialized || auth.activeOperation !== null) return false;
  return ownerId === null
    ? auth.status === "guest"
    : auth.status === "authenticated" && auth.customer?.id === ownerId;
}

function message(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback;
}

// The checkout boundary keys its form by owner ID. Initial data is loaded
// before the form mounts, so draft restoration needs no state-copying effect.
export function useCheckoutDraft(ownerId: number | null, initial?: InitialCheckoutDraft) {
  const initialRecord = initial?.record?.ownerId === ownerId ? initial.record : null;
  const [record, setRecord] = useState<UnifiedDraft | null>(initialRecord);
  const [loading, setLoading] = useState(initial === undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(initial?.error ?? null);
  const [notice, setNotice] = useState<string | null>(null);
  const mountedRef = useRef(false);
  const operationRef = useRef(false);
  const recordRef = useRef<UnifiedDraft | null>(initialRecord);
  const controllerRef = useRef<AbortController | null>(null);
  const generationRef = useRef(0);
  const hasInitial = initial !== undefined;

  // Only asynchronous request completions update state here.
  const read = useCallback(async (controller: AbortController): Promise<UnifiedDraft | null> => {
    const generation = generationRef.current;
    const current = () => mountedRef.current && !controller.signal.aborted &&
      controllerRef.current === controller && generationRef.current === generation && identityMatches(ownerId);
    try {
      if (!identityMatches(ownerId)) throw new Error("Your checkout session has changed.");
      const result = await loadUnifiedDraft(ownerId, controller.signal);
      if (!current() || result.ownerId !== ownerId) return null;
      recordRef.current = result;
      setRecord(result);
      setError(null);
      return result;
    } catch (cause) {
      if (current()) {
        recordRef.current = null;
        setRecord(null);
        setError(message(cause, "Unable to load checkout draft."));
      }
      return null;
    } finally {
      if (current()) setLoading(false);
    }
  }, [ownerId]);

  useEffect(() => {
    mountedRef.current = true;
    generationRef.current += 1;
    const controller = new AbortController();
    controllerRef.current = controller;
    // Initial loading is already true; do not call the event-driven reload().
    if (!hasInitial) {
      void loadUnifiedDraft(ownerId, controller.signal).then((result) => {
        if (controller.signal.aborted || !mountedRef.current || controllerRef.current !== controller || !identityMatches(ownerId)) return;
        if (result.ownerId !== ownerId) throw new Error("Checkout draft owner mismatch.");
        recordRef.current = result;
        setRecord(result);
        setError(null);
      }).catch((cause: unknown) => {
        if (controller.signal.aborted || !mountedRef.current || controllerRef.current !== controller || !identityMatches(ownerId)) return;
        recordRef.current = null;
        setRecord(null);
        setError(message(cause, "Unable to load checkout draft."));
      }).finally(() => {
        if (!controller.signal.aborted && mountedRef.current && controllerRef.current === controller && identityMatches(ownerId)) setLoading(false);
      });
    }
    return () => {
      mountedRef.current = false;
      generationRef.current += 1;
      controllerRef.current?.abort();
      operationRef.current = false;
    };
  }, [ownerId, hasInitial]);

  const reload = useCallback(async (): Promise<UnifiedDraft | null> => {
    if (!mountedRef.current || operationRef.current || !identityMatches(ownerId)) return null;
    operationRef.current = true;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      return await read(controller);
    } finally {
      if (controllerRef.current === controller) operationRef.current = false;
    }
  }, [ownerId, read]);

  const save = useCallback(async (draft: CheckoutDraft): Promise<boolean> => {
    const previous = recordRef.current;
    if (!mountedRef.current || operationRef.current || !previous || previous.ownerId !== ownerId || !identityMatches(ownerId)) return false;
    operationRef.current = true;
    const generation = generationRef.current;
    const current = () => mountedRef.current && generationRef.current === generation && identityMatches(ownerId);
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveUnifiedDraft(ownerId, previous.revision, draft);
      if (!current()) return false;
      if (result.ownerId !== ownerId) throw new Error("Checkout draft owner mismatch.");
      recordRef.current = result;
      setRecord(result);
      setNotice("Your checkout information has been saved.");
      return true;
    } catch (cause) {
      if (current()) {
        // The server may have committed despite a network error. Reload before retrying.
        recordRef.current = null;
        setRecord(null);
        setError(message(cause, "Unable to save checkout draft."));
      }
      return false;
    } finally {
      if (mountedRef.current && generationRef.current === generation) {
        operationRef.current = false;
        setSaving(false);
      }
    }
  }, [ownerId]);

  const ownedRecord = record?.ownerId === ownerId ? record : null;
  return { record: ownedRecord, loading, saving, error, notice, reload, save,
    canSave: ownedRecord !== null && !loading && !saving };
}
