import "server-only";

import HomepageSectionRenderer from
  "./HomepageSectionRenderer";

import HomepageFallback from
  "./HomepageFallback";

import {
  getStorefrontHomepage,
} from "@/lib/homepage/service";

import {
  isImplementedHomepageSection,
} from "@/lib/homepage/types";

interface HomepageRendererProps {
  preview?: boolean;
}

export default async function HomepageRenderer({
  preview = false,
}: HomepageRendererProps) {
  const homepage =
    await getStorefrontHomepage();

  if (
    homepage.status === "unavailable"
  ) {
    return (
      <>

        <h1 className="sr-only">
          TechBazar
        </h1>

        <HomepageFallback
          reason="unavailable"
        />

      </>
    );
  }

  const sections = preview
    ? homepage.sections
    : homepage.sections.filter(
        (section) =>
          isImplementedHomepageSection(
            section.type,
          ),
      );

  if (!sections.length) {
    return (
      <>

        <h1 className="sr-only">
          TechBazar
        </h1>

        <HomepageFallback
          reason="empty"
        />

      </>
    );
  }

  return (
    <>

      {!preview && (
        <h1 className="sr-only">

          TechBazar — Electronics and
          Technology Products

        </h1>
      )}

      <div className="homepage-content">

        {sections.map((section, index) => (

          <HomepageSectionRenderer
            key={section.id}
            section={section}
            preview={preview}
            priority={
              !preview &&
              index === 0 &&
              section.type === "hero"
            }
          />

        ))}

        {!preview && (
          <div className="homepage-empty-fallback">

            <HomepageFallback
              reason="empty"
            />

          </div>
        )}

      </div>

    </>
  );
}