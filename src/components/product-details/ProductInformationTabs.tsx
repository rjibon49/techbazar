"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";

import { cn } from "@/lib/utils";

// ==========================================
// Tab Configuration
// ==========================================

export interface ProductInformationTab {
  id: string;

  label: string;

  content: ReactNode;
}

interface ProductInformationTabsProps {
  tabs: ProductInformationTab[];
}

// ==========================================
// Product Information Tabs
// ==========================================

export default function ProductInformationTabs({
  tabs,
}: ProductInformationTabsProps) {
  const baseId =
    useId();

  const [activeTab, setActiveTab] =
    useState(
      tabs[0]?.id ?? "",
    );

  const tabRefs =
    useRef<
      Map<string, HTMLButtonElement>
    >(new Map());

  const selectedTab =
    tabs.some(
      (tab) =>
        tab.id === activeTab,
    )
      ? activeTab
      : tabs[0]?.id ?? "";

  const hasReviewsTab =
    tabs.some(
      (tab) =>
        tab.id === "reviews",
    );

  // ========================================
  // Support Review Anchor Navigation
  // ========================================

  useEffect(() => {
    if (!hasReviewsTab) {
      return;
    }

    let frame: number | null =
      null;

    function openReviewsFromHash() {
      if (
        window.location.hash !==
        "#product-reviews"
      ) {
        return;
      }

      if (frame !== null) {
        window.cancelAnimationFrame(
          frame,
        );
      }

      frame =
        window.requestAnimationFrame(
          () => {
            setActiveTab("reviews");

            document
              .getElementById(
                "product-reviews",
              )
              ?.scrollIntoView({
                behavior: "instant",

                block: "start",
              });

            frame = null;
          },
        );
    }

    openReviewsFromHash();

    window.addEventListener(
      "hashchange",

      openReviewsFromHash,
    );

    window.addEventListener(
      "techbazar:open-reviews",

      openReviewsFromHash,
    );

    return () => {
      window.removeEventListener(
        "hashchange",

        openReviewsFromHash,
      );

      window.removeEventListener(
        "techbazar:open-reviews",

        openReviewsFromHash,
      );

      if (frame !== null) {
        window.cancelAnimationFrame(
          frame,
        );
      }
    };
  }, [hasReviewsTab]);

  // ========================================
  // Select Tab
  // ========================================

  function selectTab(
    id: string,

    focus = false,
  ) {
    if (
      !tabs.some(
        (tab) =>
          tab.id === id,
      )
    ) {
      return;
    }

    setActiveTab(id);

    // Remove stale review hash when
    // the customer selects another tab.

    if (
      id !== "reviews" &&
      window.location.hash ===
        "#product-reviews"
    ) {
      window.history.replaceState(
        window.history.state,

        "",

        window.location.pathname +
        window.location.search,
      );
    }

    if (focus) {
      tabRefs.current
        .get(id)
        ?.focus();
    }
  }

  // ========================================
  // Keyboard Navigation
  // ========================================

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,

    index: number,
  ) {
    if (!tabs.length) {
      return;
    }

    let nextIndex = index;

    switch (event.key) {
      case "ArrowRight":
        nextIndex =
          (index + 1) %
          tabs.length;

        break;

      case "ArrowLeft":
        nextIndex =
          (
            index +
            tabs.length -
            1
          ) %
          tabs.length;

        break;

      case "Home":
        nextIndex = 0;

        break;

      case "End":
        nextIndex =
          tabs.length - 1;

        break;

      default:
        return;
    }

    event.preventDefault();

    const nextTab =
      tabs[nextIndex];

    if (nextTab) {
      selectTab(
        nextTab.id,

        true,
      );
    }
  }

  if (!tabs.length) {
    return null;
  }

  return (
    <div className="product-information-tabs">

      {/* Tab Navigation */}

      <div
        role="tablist"

        aria-label="Product information"

        aria-orientation="horizontal"

        className="product-information-tablist"
      >

        {tabs.map((tab, index) => {
          const selected =
            selectedTab === tab.id;

          const tabId =
            `${baseId}-tab-${tab.id}`;

          const panelId =
            `${baseId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}

              ref={(element) => {
                if (element) {
                  tabRefs.current.set(
                    tab.id,

                    element,
                  );
                } else {
                  tabRefs.current.delete(
                    tab.id,
                  );
                }
              }}

              id={tabId}

              type="button"

              role="tab"

              aria-selected={
                selected
              }

              aria-controls={
                panelId
              }

              tabIndex={
                selected
                  ? 0
                  : -1
              }

              onClick={() =>
                selectTab(
                  tab.id,
                )
              }

              onKeyDown={(event) =>
                handleKeyDown(
                  event,

                  index,
                )
              }

              className={cn(
                "product-information-tab",

                selected &&
                  "product-information-tab-active",
              )}
            >

              {tab.label}

            </button>
          );
        })}

      </div>

      {/* Review Navigation Anchor */}

      {hasReviewsTab && (

        <div
          id="product-reviews"

          aria-hidden="true"

          className="product-reviews-anchor"
        />

      )}

      {/* Tab Panels */}

      {tabs.map((tab) => {
        const selected =
          selectedTab === tab.id;

        return (
          <div
            key={tab.id}

            id={`${baseId}-panel-${tab.id}`}

            role="tabpanel"

            aria-labelledby={
              `${baseId}-tab-${tab.id}`
            }

            hidden={!selected}

            tabIndex={0}

            className="product-information-panel"
          >

            {tab.content}

          </div>
        );
      })}

    </div>
  );
}