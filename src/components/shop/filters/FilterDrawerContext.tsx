"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

// ==========================================
// Context Types
// ==========================================

interface FilterDrawerContextValue {
  closeDrawer: () => void;
}

interface FilterDrawerProviderProps {
  children: ReactNode;

  closeDrawer: () => void;
}

// ==========================================
// Filter Drawer Context
// ==========================================

const FilterDrawerContext =
  createContext<FilterDrawerContextValue | null>(
    null,
  );

// ==========================================
// Context Provider
// ==========================================

export function FilterDrawerProvider({
  children,

  closeDrawer,
}: FilterDrawerProviderProps) {
  const value =
    useMemo<FilterDrawerContextValue>(
      () => ({
        closeDrawer,
      }),

      [closeDrawer],
    );

  return (
    <FilterDrawerContext.Provider
      value={value}
    >

      {children}

    </FilterDrawerContext.Provider>
  );
}

// ==========================================
// Context Hook
// ==========================================

export function useFilterDrawer():
  FilterDrawerContextValue | null {
  return useContext(
    FilterDrawerContext,
  );
}