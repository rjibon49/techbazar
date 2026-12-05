import type {
  HomepageCategory,
} from "@/lib/homepage/categories";

// ==========================================
// Category Archive Information
// ==========================================

export interface CategoryArchive {
  id: number;

  name: string;

  slug: string;

  parent: number;

  count: number;

  description: string;

  href: string;
}

// ==========================================
// Category Archive Result
// ==========================================

export type CategoryArchiveResult =
  | {
      status: "ready";

      category: CategoryArchive;

      ancestors: CategoryArchive[];

      children: HomepageCategory[];

      requestedPath: string;
    }
  | {
      status: "not_found";
    }
  | {
      status: "unavailable";
    };