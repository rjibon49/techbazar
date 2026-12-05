import {
  Search,
} from "lucide-react";

import Button from
  "@/components/ui/Button";

interface SearchResultFormProps {
  query?: string;

  mode?: "text" | "sku";
}

export default function SearchResultForm({
  query = "",

  mode = "text",
}: SearchResultFormProps) {
  return (
    <form
      action="/search"
      method="get"
      role="search"
      className="flex flex-wrap gap-3"
    >

      <div className="relative min-w-0 flex-1">

        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          type="search"
          name="q"
          defaultValue={query}
          minLength={2}
          maxLength={120}
          required
          aria-label="Search products"
          placeholder="Search products..."
          className="h-11 w-full rounded-md border border-border bg-surface pl-10 pr-3 text-sm"
        />

      </div>

      <select
        name="mode"
        aria-label="Search type"
        defaultValue={mode}
        className="h-11 rounded-md border border-border bg-surface px-3 text-sm"
      >
        <option value="text">
          Product name
        </option>

        <option value="sku">
          Exact SKU
        </option>
      </select>

      <Button type="submit">
        Search
      </Button>

    </form>
  );
}