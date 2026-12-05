import {
  MAX_WISHLIST_ITEMS,
  WISHLIST_STORAGE_VERSION,
  wishlistItemSchema,
  wishlistStorageSchema,
  type WishlistItem,
  type WishlistStorageData,
} from "./schemas";

// ==========================================
// Wishlist Storage Configuration
// ==========================================

export const WISHLIST_STORAGE_KEY =
  "techbazar_wishlist";

const MAX_STORAGE_LENGTH =
  1024 * 1024;

// ==========================================
// Storage Operation Results
// ==========================================

export type WishlistStorageReadResult =
  | {
      success: true;
      items: WishlistItem[];
    }
  | {
      success: false;
      items: WishlistItem[];
      code: string;
      message: string;
    };

export type WishlistStorageWriteResult =
  | {
      success: true;
    }
  | {
      success: false;
      code: string;
      message: string;
    };

// ==========================================
// Sanitize Wishlist Items
// ==========================================

export function sanitizeWishlistItems(
  candidates: unknown[],
): WishlistItem[] {
  const items: WishlistItem[] = [];

  const seen =
    new Set<number>();

  for (const candidate of candidates) {
    if (
      items.length >= MAX_WISHLIST_ITEMS
    ) {
      break;
    }

    const parsed =
      wishlistItemSchema.safeParse(
        candidate,
      );

    if (!parsed.success) {
      continue;
    }

    const item =
      parsed.data;

    if (seen.has(item.id)) {
      continue;
    }

    seen.add(item.id);

    items.push(item);
  }

  return items;
}

// ==========================================
// Parse Persisted Wishlist Data
// ==========================================

export function parseWishlistStorage(
  raw: string | null,
): WishlistStorageReadResult {
  if (raw === null) {
    return {
      success: true,
      items: [],
    };
  }

  if (
    raw.length > MAX_STORAGE_LENGTH
  ) {
    return {
      success: false,
      items: [],
      code: "WISHLIST_STORAGE_TOO_LARGE",
      message:
        "Saved wishlist data is too large.",
    };
  }

  let payload: unknown;

  try {
    payload =
      JSON.parse(raw);
  } catch {
    return {
      success: false,
      items: [],
      code: "WISHLIST_INVALID_JSON",
      message:
        "Saved wishlist data could not be read.",
    };
  }

  const parsed =
    wishlistStorageSchema.safeParse(
      payload,
    );

  if (!parsed.success) {
    return {
      success: false,
      items: [],
      code: "WISHLIST_INVALID_STORAGE",
      message:
        "Saved wishlist data has an unsupported format.",
    };
  }

  return {
    success: true,

    items:
      sanitizeWishlistItems(
        parsed.data.items,
      ),
  };
}

// ==========================================
// Read Wishlist from Browser Storage
// ==========================================

export function readWishlistStorage():
  WishlistStorageReadResult {
  if (
    typeof window === "undefined"
  ) {
    return {
      success: true,
      items: [],
    };
  }

  try {
    const raw =
      window.localStorage.getItem(
        WISHLIST_STORAGE_KEY,
      );

    return parseWishlistStorage(raw);
  } catch {
    return {
      success: false,
      items: [],
      code: "WISHLIST_STORAGE_UNAVAILABLE",
      message:
        "Wishlist storage is unavailable in this browser.",
    };
  }
}

// ==========================================
// Write Wishlist to Browser Storage
// ==========================================

export function writeWishlistStorage(
  items: WishlistItem[],
): WishlistStorageWriteResult {
  if (
    typeof window === "undefined"
  ) {
    return {
      success: false,
      code: "WISHLIST_BROWSER_REQUIRED",
      message:
        "Wishlist storage requires a browser.",
    };
  }

  const sanitized =
    sanitizeWishlistItems(items);

  if (
    sanitized.length !== items.length
  ) {
    return {
      success: false,
      code: "WISHLIST_INVALID_ITEMS",
      message:
        "The wishlist contains invalid products.",
    };
  }

  const data: WishlistStorageData = {
    version:
      WISHLIST_STORAGE_VERSION,

    items: sanitized,
  };

  try {
    const serialized =
      JSON.stringify(data);

    if (
      serialized.length >
      MAX_STORAGE_LENGTH
    ) {
      return {
        success: false,
        code: "WISHLIST_STORAGE_TOO_LARGE",
        message:
          "The wishlist exceeds the storage limit.",
      };
    }

    window.localStorage.setItem(
      WISHLIST_STORAGE_KEY,
      serialized,
    );

    return {
      success: true,
    };
  } catch {
    return {
      success: false,
      code: "WISHLIST_STORAGE_WRITE_FAILED",
      message:
        "Your wishlist could not be saved on this device.",
    };
  }
}