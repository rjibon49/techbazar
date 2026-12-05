import { Suspense } from "react";

import {
  connection,
} from "next/server";

import {
  notFound,
} from "next/navigation";

import {
  CheckCircle2,
  AlertCircle,
  Settings,
  Menu,
  ImageIcon,
  LayoutTemplate,
  PanelBottom,
} from "lucide-react";

import { env } from "@/config/env";

import {
  getSiteSettings,
  getNavigationMenus,
  getBanners,
  getHomepage,
  getSiteFooter,
} from "@/lib/wordpress";

function DataPreview({
  data,
}: {
  data: unknown;
}) {
  return (
    <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

async function ConnectorTestContent() {
  await connection();

  if (env.APP_ENV !== "development") {
    notFound();
  }

  const results = await Promise.allSettled([
    getSiteSettings(),

    getNavigationMenus(),

    getBanners(),

    getHomepage(),

    getSiteFooter(),
  ] as const);

  const modules = [
    {
      name: "General Settings",
      icon: Settings,
    },
    {
      name: "Navigation Menus",
      icon: Menu,
    },
    {
      name: "Banners & Sliders",
      icon: ImageIcon,
    },
    {
      name: "Homepage Builder",
      icon: LayoutTemplate,
    },
    {
      name: "Footer Manager",
      icon: PanelBottom,
    },
  ];

  const connected = results.filter(
    (result) =>
      result.status === "fulfilled",
  ).length;

  const healthy =
    connected === modules.length;

  const settings =
    results[0].status === "fulfilled"
      ? results[0].value
      : null;

  const menus =
    results[1].status === "fulfilled"
      ? results[1].value
      : null;

  const banners =
    results[2].status === "fulfilled"
      ? results[2].value
      : null;

  const homepage =
    results[3].status === "fulfilled"
      ? results[3].value
      : null;

  const footer =
    results[4].status === "fulfilled"
      ? results[4].value
      : null;

  const totalMenuItems = menus
    ? Object.values(menus).reduce(
        (total, items) =>
          total + items.length,
        0,
      )
    : 0;

  const stats = [
    {
      label: "Connected Modules",
      value: `${connected}/${modules.length}`,
    },

    {
      label: "Top-level Menu Items",
      value: totalMenuItems,
    },

    {
      label: "Active Banners",
      value: banners?.count ?? 0,
    },

    {
      label: "Homepage Sections",
      value: homepage?.count ?? 0,
    },

    {
      label: "Footer Columns",
      value: footer?.columns.length ?? 0,
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-7xl px-5 py-10">

        {/* Connection Summary */}

        <div
          className={`mb-8 rounded-2xl border p-6 ${
            healthy
              ? "border-green-200 bg-green-50"
              : "border-amber-200 bg-amber-50"
          }`}
        >

          <div className="flex items-center gap-3">

            {healthy ? (
              <CheckCircle2
                className="text-green-600"
                size={28}
              />
            ) : (
              <AlertCircle
                className="text-amber-600"
                size={28}
              />
            )}

            <h1 className="text-2xl font-bold text-slate-900">

              {healthy
                ? "TechBazar Connector Connected"
                : "Connector Partially Available"}

            </h1>

          </div>

          <p className="mt-3 text-sm text-slate-600">

            WordPress headless connector
            integration test dashboard.

          </p>

          <p className="mt-2 text-sm font-medium">

            Backend: {env.WORDPRESS_URL}

          </p>

        </div>

        {/* Statistics */}

        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">

          {stats.map((stat) => (

            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >

              <p className="text-xs text-slate-500">
                {stat.label}
              </p>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>

            </div>

          ))}

        </div>

        {/* Branding Preview */}

        {settings && (

          <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6">

            <h2 className="mb-5 text-xl font-bold">
              Website Branding
            </h2>

            <div className="flex flex-wrap items-center gap-6">

              <div>

                <p className="text-sm text-slate-500">
                  Website Name
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {settings.branding.site_name}
                </p>

              </div>

              <div>

                <p className="mb-2 text-sm text-slate-500">
                  Primary Color
                </p>

                <div className="flex items-center gap-2">

                  <div
                    className="h-10 w-10 rounded-lg border"
                    style={{
                      backgroundColor:
                        settings.branding.primary_color,
                    }}
                  />

                  <code className="text-xs">

                    {settings.branding.primary_color}

                  </code>

                </div>

              </div>

              <div>

                <p className="mb-2 text-sm text-slate-500">
                  Secondary Color
                </p>

                <div className="flex items-center gap-2">

                  <div
                    className="h-10 w-10 rounded-lg border"
                    style={{
                      backgroundColor:
                        settings.branding.secondary_color,
                    }}
                  />

                  <code className="text-xs">

                    {settings.branding.secondary_color}

                  </code>

                </div>

              </div>

            </div>

          </section>

        )}

        {/* Homepage Configuration */}

        {homepage &&
          homepage.sections.length > 0 && (

          <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6">

            <h2 className="mb-5 text-xl font-bold">
              Homepage Sections
            </h2>

            <div className="space-y-3">

              {homepage.sections.map(
                (section) => (

                  <div
                    key={section.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                  >

                    <div>

                      <p className="font-semibold">

                        {section.heading ||
                          section.type}

                      </p>

                      <p className="mt-1 text-xs text-slate-500">

                        {section.type} ·
                        {" "}
                        {section.layout}

                      </p>

                    </div>

                    <div className="text-right text-xs text-slate-600">

                      <p>
                        Order: {section.sort_order}
                      </p>

                      <p>
                        Items: {section.item_limit}
                      </p>

                    </div>

                  </div>

                ),
              )}

            </div>

          </section>

        )}

        {/* Module Responses */}

        <div className="space-y-6">

          {modules.map((module, index) => {
            const result = results[index];

            const Icon = module.icon;

            const success =
              result.status === "fulfilled";

            return (

              <section
                key={module.name}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >

                <div className="mb-4 flex items-center justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <Icon
                      size={20}
                      className="text-slate-600"
                    />

                    <h2 className="text-lg font-bold">
                      {module.name}
                    </h2>

                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      success
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >

                    {success
                      ? "Connected"
                      : "Failed"}

                  </span>

                </div>

                {result.status ===
                "fulfilled" ? (

                  <DataPreview
                    data={result.value}
                  />

                ) : (

                  <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">

                    Unable to load this module.

                    Check the connector health API
                    and terminal logs.

                  </p>

                )}

              </section>

            );
          })}

        </div>

      </div>

    </main>
  );
}

export default function ConnectorTestPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center">

          Connecting to TechBazar
          Headless Connector...

        </div>
      }
    >
      <ConnectorTestContent />
    </Suspense>
  );
}