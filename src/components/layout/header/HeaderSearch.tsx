"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { useRouter } from "next/navigation";

import {
  Search,
  X,
} from "lucide-react";

import SearchSuggestions from
  "@/components/search/SearchSuggestions";

import { cn } from "@/lib/utils";

import {
  SEARCH_CONFIG,
} from "@/lib/search/schemas";

import type {
  SearchSuggestionsResponse,
} from "@/types/search";

interface HeaderSearchProps {
  className?: string;

  enabled?: boolean;
}

type SearchState = {
  query: string;

  results: SearchSuggestionsResponse | null;

  error: string | null;

  loading: boolean;
};

export default function HeaderSearch({
  className,

  enabled = true,
}: HeaderSearchProps) {
  const router = useRouter();

  const inputId = useId();

  const listId = `${inputId}-suggestions`;

  const wrapperRef =
    useRef<HTMLDivElement>(null);

  const inputRef =
    useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");

  const [open, setOpen] = useState(false);

  const [activeIndex, setActiveIndex] =
    useState(-1);

  const [state, setState] =
    useState<SearchState>({
      query: "",

      results: null,

      error: null,

      loading: false,
    });

  const cleanQuery = query
    .trim()
    .normalize("NFC")
    .replace(/\s+/g, " ");

  const validQuery =
    cleanQuery.length >=
      SEARCH_CONFIG.minLength &&
    cleanQuery.length <=
      SEARCH_CONFIG.maxLength;

  const currentState =
    state.query === cleanQuery
      ? state
      : null;

  const results =
    currentState?.results ?? null;

  const loading =
    validQuery &&
    (
      !currentState ||
      currentState.loading
    );

  const error =
    currentState?.error ?? null;

  const showSuggestions =
    enabled &&
    open &&
    validQuery;

  // ==========================================
  // Debounced Search Request
  // ==========================================

  useEffect(() => {
    if (!enabled || !open || !validQuery) {
      return;
    }

    const controller =
      new AbortController();

    let cancelled = false;

    const timer = window.setTimeout(
      async () => {
        setState({
          query: cleanQuery,

          results: null,

          error: null,

          loading: true,
        });

        try {
          const params =
            new URLSearchParams({
              q: cleanQuery,
            });

          const response = await fetch(
            `/api/search?${params.toString()}`,
            {
              method: "GET",

              cache: "no-store",

              signal: controller.signal,
            },
          );

          if (!response.ok) {
            throw new Error(
              response.status === 429
                ? "Too many requests. Please try again shortly."
                : "Search is temporarily unavailable.",
            );
          }

          const data =
            (await response.json()) as
              SearchSuggestionsResponse;

          if (cancelled) {
            return;
          }

          setState({
            query: cleanQuery,

            results: data,

            error: null,

            loading: false,
          });
        } catch (error) {
          if (
            cancelled ||
            controller.signal.aborted
          ) {
            return;
          }

          setState({
            query: cleanQuery,

            results: null,

            error:
              error instanceof Error
                ? error.message
                : "Unable to search products.",

            loading: false,
          });
        }
      },

      SEARCH_CONFIG.debounceMs,
    );

    return () => {
      cancelled = true;

      window.clearTimeout(timer);

      controller.abort();
    };
  }, [
    cleanQuery,
    enabled,
    open,
    validQuery,
  ]);

  // ==========================================
  // Close on Outside Click
  // ==========================================

  useEffect(() => {
    function handleOutsideClick(
      event: PointerEvent,
    ) {
      if (
        wrapperRef.current &&
        event.target instanceof Node &&
        !wrapperRef.current.contains(
          event.target,
        )
      ) {
        setOpen(false);

        setActiveIndex(-1);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );
    };
  }, []);

  function closeSuggestions() {
    setOpen(false);

    setActiveIndex(-1);
  }

  function clearSearch() {
    setQuery("");

    setActiveIndex(-1);

    setState({
      query: "",

      results: null,

      error: null,

      loading: false,
    });

    inputRef.current?.focus();
  }

  // ==========================================
  // Available Keyboard Options
  // ==========================================

  const selectableUrls = [
    ...(results?.products ?? []).map(
      (product) =>
        `/product/${encodeURIComponent(
          product.slug,
        )}`,
    ),

    ...(results?.categories ?? []).map(
      (category) => category.url,
    ),
  ];

  const activeOptionId =
    showSuggestions &&
    !loading &&
    activeIndex >= 0 &&
    activeIndex < selectableUrls.length
      ? `${listId}-option-${activeIndex}`
      : undefined;

  function submitSearch() {
    if (!enabled || !validQuery) {
      return;
    }

    const params =
      new URLSearchParams({
        q: cleanQuery,
      });

    if (results?.mode === "sku") {
      params.set("mode", "sku");
    }

    closeSuggestions();

    router.push(
      `/search?${params.toString()}`,
    );
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    submitSearch();
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Escape") {
      event.preventDefault();

      closeSuggestions();

      return;
    }

    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp"
    ) {
      if (!validQuery) {
        return;
      }

      event.preventDefault();

      setOpen(true);

      if (!selectableUrls.length || loading) {
        return;
      }

      setActiveIndex((previous) => {
        if (event.key === "ArrowDown") {
          return (
            previous + 1
          ) % selectableUrls.length;
        }

        return previous <= 0
          ? selectableUrls.length - 1
          : previous - 1;
      });

      return;
    }

    if (
      event.key === "Enter" &&
      showSuggestions &&
      !loading &&
      activeIndex >= 0 &&
      selectableUrls[activeIndex]
    ) {
      event.preventDefault();

      const href =
        selectableUrls[activeIndex];

      closeSuggestions();

      router.push(href);
    }
  }

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative min-w-0 flex-1",
        className,
      )}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          closeSuggestions();
        }
      }}
    >

      <form
        action="/search"
        method="get"
        role="search"
        onSubmit={handleSubmit}
      >

        <div className="flex h-12 w-full overflow-hidden rounded-md border border-primary bg-surface">

          <label
            htmlFor={inputId}
            className="sr-only"
          >
            Search products
          </label>

          <input
            ref={inputRef}
            id={inputId}
            type="search"
            name="q"
            value={query}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls={
              showSuggestions
                ? listId
                : undefined
            }
            aria-activedescendant={
              activeOptionId
            }
            placeholder="Search products or SKU..."
            autoComplete="off"
            maxLength={
              SEARCH_CONFIG.maxLength
            }
            disabled={!enabled}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);

              setActiveIndex(-1);

              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            className="min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-muted"
          />

          {query && (
            <button
              type="button"
              disabled={!enabled}
              onClick={clearSearch}
              aria-label="Clear search"
              className="flex w-9 shrink-0 items-center justify-center text-muted hover:text-foreground"
            >
              <X size={17} />
            </button>
          )}

          <button
            type="submit"
            disabled={!enabled || !validQuery}
            aria-label="Search products"
            className="flex w-14 shrink-0 items-center justify-center bg-primary text-primary-foreground transition-colors hover:brightness-95 disabled:opacity-70"
          >
            <Search size={21} />
          </button>

        </div>

      </form>

      {showSuggestions && (
        <SearchSuggestions
          id={listId}
          query={cleanQuery}
          loading={loading}
          error={error}
          results={results}
          activeIndex={activeIndex}
          onActiveIndexChange={
            setActiveIndex
          }
          onClose={closeSuggestions}
        />
      )}

    </div>
  );
}