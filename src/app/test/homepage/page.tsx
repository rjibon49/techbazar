import { Suspense } from "react";

import { connection } from "next/server";

import { notFound } from "next/navigation";

import { env } from "@/config/env";

import Container from
  "@/components/layout/Container";

import Badge from
  "@/components/ui/Badge";

import HomepageSectionRenderer from
  "@/components/homepage/HomepageSectionRenderer";

import {
  getStorefrontHomepage,
} from "@/lib/homepage/service";

import {
  isImplementedHomepageSection,
} from "@/lib/homepage/types";

import {
  normalizeHomepageColumns,
} from "@/lib/homepage/config";

import {
  buildHomepageProductQuery,
} from "@/lib/homepage/product-query";

import {
  getHomepageDiagnostics,
} from "@/lib/homepage/diagnostics";

async function HomepageTestContent() {
  await connection();

  if (env.APP_ENV !== "development") {
    notFound();
  }

  const homepage =
    await getStorefrontHomepage();

  const implemented =
  homepage.sections.filter(
    (section) =>
      isImplementedHomepageSection(
        section.type,
      ),
  );

  const pending =
    homepage.sections.length -
    implemented.length;


    const diagnostics =
  getHomepageDiagnostics(
    homepage.sections,
  );

const errorCount =
  diagnostics.filter(
    (item) => item.level === "error",
  ).length;

const warningCount =
  diagnostics.filter(
    (item) => item.level === "warning",
  ).length;

  return (
    <main className="min-h-screen bg-background">

      <Container className="py-8">

        <div className="rounded-xl border border-border bg-surface p-6">

          <Badge variant="primary">

            Phase 7.8

          </Badge>

          <h1 className="mt-4 text-3xl font-bold">

            Homepage Builder Preview

          </h1>

          <p className="mt-3 text-sm text-muted">

            Dynamic homepage configuration
            and section renderer diagnostics.

          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">

            <div className="rounded-lg border border-border p-4">

              <p className="text-xs text-muted">

                API Status

              </p>

              <p className="mt-2 text-lg font-semibold capitalize">

                {homepage.status}

              </p>

            </div>

            <div className="rounded-lg border border-border p-4">

              <p className="text-xs text-muted">

                Configured Sections

              </p>

              <p className="mt-2 text-2xl font-bold">

                {homepage.sections.length}

              </p>

            </div>

            <div className="rounded-lg border border-border p-4">

              <p className="text-xs text-muted">

                Implemented Renderers

              </p>

              <p className="mt-2 text-2xl font-bold text-success">

                {implemented.length}

              </p>

            </div>

            <div className="rounded-lg border border-border p-4">

              <p className="text-xs text-muted">

                Pending Renderers

              </p>

              <p className="mt-2 text-2xl font-bold text-warning">

                {pending}

              </p>

            </div>

          </div>

        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-surface">

          <table className="w-full min-w-[800px] text-left text-sm">

            <thead className="border-b border-border bg-slate-50">

              <tr>

                <th className="p-4">
                  Order
                </th>

                <th className="p-4">
                  Section
                </th>

                <th className="p-4">
                  Type
                </th>

                <th className="p-4">
                  Layout
                </th>

                <th className="p-4">
                  Columns
                </th>

                <th className="p-4">
                  Limit
                </th>

                <th className="p-4">
                  Renderer
                </th>

              </tr>

            </thead>

            <tbody>

              {homepage.sections.map((section) => {
                const columns =
                  normalizeHomepageColumns(
                    section.columns,
                  );

                const supported =
                    isImplementedHomepageSection(
                        section.type,
                    );

                return (
                  <tr
                    key={section.id}
                    className="border-b border-border/60 last:border-b-0"
                  >

                    <td className="p-4">

                      {section.sort_order}

                    </td>

                    <td className="p-4 font-medium">

                      {section.heading ||
                        `Section ${section.id}`}

                    </td>

                    <td className="p-4">

                      {section.type}

                    </td>

                    <td className="p-4 capitalize">

                      {section.layout}

                    </td>

                    <td className="p-4">

                      {columns.desktop}-
                      {columns.tablet}-
                      {columns.mobile}

                    </td>

                    <td className="p-4">

                      {section.item_limit}

                    </td>

                    <td className="p-4">

                      <Badge
                        variant={
                          supported
                            ? "success"
                            : "warning"
                        }
                      >

                        {supported
                          ? "Implemented"
                          : "Pending"}

                      </Badge>

                    </td>

                  </tr>
                );
              })}

              {!homepage.sections.length && (
                <tr>

                  <td
                    colSpan={7}
                    className="p-8 text-center text-muted"
                  >

                    No homepage sections available.
                    Check WordPress Homepage Builder.

                  </td>

                </tr>
              )}

            </tbody>

          </table>

        </div>
        <div className="mt-6 rounded-xl border border-border bg-surface p-6">

  <h2 className="text-lg font-bold">
    Product Query Diagnostics
  </h2>

  <p className="mt-2 text-sm text-muted">
    Effective WooCommerce queries after
    homepage configuration validation.
  </p>

  <div className="mt-5 space-y-4">

    {homepage.sections.map((section) => {
      const query =
        buildHomepageProductQuery(
          section,
        );

      if (!query) {
        return null;
      }

      return (
        <details
          key={section.id}
          className="rounded-lg border border-border p-4"
        >

          <summary className="cursor-pointer text-sm font-medium">

            {section.heading ||
              section.type}

          </summary>

          <pre className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-4 text-xs">

            {JSON.stringify(
              query,
              null,
              2,
            )}

          </pre>

        </details>
      );
    })}

  </div>

</div>

<div className="mt-6 rounded-xl border border-border bg-surface p-6">

  <div className="flex flex-wrap items-center justify-between gap-3">

    <h2 className="text-lg font-bold">
      Homepage Configuration Health
    </h2>

    <Badge
      variant={
        errorCount > 0
          ? "warning"
          : warningCount > 0
            ? "warning"
            : "success"
      }
    >
      {errorCount > 0
        ? "Errors Found"
        : warningCount > 0
          ? "Review Required"
          : "Healthy"}
    </Badge>

  </div>

  <div className="mt-5 grid grid-cols-3 gap-3">

    <div className="rounded-lg border border-border p-4">

      <p className="text-xs text-muted">
        Sections
      </p>

      <p className="mt-2 text-2xl font-bold">
        {homepage.sections.length}
      </p>

    </div>

    <div className="rounded-lg border border-border p-4">

      <p className="text-xs text-muted">
        Errors
      </p>

      <p className="mt-2 text-2xl font-bold text-red-600">
        {errorCount}
      </p>

    </div>

    <div className="rounded-lg border border-border p-4">

      <p className="text-xs text-muted">
        Warnings
      </p>

      <p className="mt-2 text-2xl font-bold text-warning">
        {warningCount}
      </p>

    </div>

  </div>

  {diagnostics.length === 0 ? (

    <p className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">

      No homepage configuration issues detected.

    </p>

  ) : (

    <div className="mt-5 space-y-3">

      {diagnostics.map((item, index) => (

        <div
          key={`${item.sectionId}-${index}`}
          className="rounded-lg border border-border p-4"
        >

          <div className="flex flex-wrap items-center gap-3">

            <Badge variant="warning">
              {item.level}
            </Badge>

            <span className="text-xs text-muted">
              Section ID: {item.sectionId}
            </span>

          </div>

          <p className="mt-2 text-sm">
            {item.message}
          </p>

        </div>

      ))}

    </div>

  )}

</div>

      </Container>


      {homepage.sections.map((section) => (

        <HomepageSectionRenderer
          key={section.id}
          section={section}
          preview
        />

      ))}

    </main>
  );
}

export default function HomepageTestPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-12">

          Loading homepage configuration...

        </Container>
      }
    >

      <HomepageTestContent />

    </Suspense>
  );
}