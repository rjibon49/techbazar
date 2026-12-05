interface ShopHeaderProps {
  title?: string;

  description?: string;
}

export default function ShopHeader({
  title = "Shop",

  description =
    "Explore our collection of electronics, industrial equipment, development boards, tools and accessories.",
}: ShopHeaderProps) {
  return (
    <header className="mb-6 md:mb-8">

      <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">

        {title}

      </h1>

      {description && (
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted md:text-base">

          {description}

        </p>
      )}

    </header>
  );
}