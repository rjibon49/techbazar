export interface BrandArchive {
  id: number;

  name: string;

  slug: string;

  description: string;

  count: number;

  image: string | null;

  imageAlt: string;

  href: string;
}

// ==========================================
// Brand Archive Result
// ==========================================

export type BrandArchiveResult =
  | {
      status: "ready";

      brand: BrandArchive;
    }
  | {
      status: "not_found";
    }
  | {
      status: "unavailable";
    };