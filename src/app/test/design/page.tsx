import { Suspense } from "react";

import { connection } from "next/server";

import { notFound } from "next/navigation";

import {
  ShoppingCart,
  Search,
  Mail,
  Heart,
  ArrowRight,
} from "lucide-react";

import { env } from "@/config/env";

import Container from
  "@/components/layout/Container";

import Section from
  "@/components/layout/Section";

import Button from
  "@/components/ui/Button";

import Input from
  "@/components/ui/Input";

import Badge from
  "@/components/ui/Badge";

async function DesignTestContent() {
  await connection();

  if (env.APP_ENV !== "development") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">

      {/* Page Introduction */}

      <Container className="py-10">

        <Badge variant="primary">
          Phase 5.1
        </Badge>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground">
          TechBazar Design System
        </h1>

        <p className="mt-3 text-muted">
          Global theme, reusable components
          and storefront design foundation.
        </p>

      </Container>

      {/* Brand Colors */}

      <Section title="Dynamic Brand Colors">

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

          <div className="overflow-hidden rounded-lg border border-border bg-surface">

            <div className="flex h-28 items-center justify-center bg-primary font-semibold text-primary-foreground">
              Primary
            </div>

            <div className="p-3 text-sm">
              WordPress Primary Color
            </div>

          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-surface">

            <div className="flex h-28 items-center justify-center bg-secondary font-semibold text-secondary-foreground">
              Secondary
            </div>

            <div className="p-3 text-sm">
              WordPress Secondary Color
            </div>

          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-surface">

            <div className="flex h-28 items-center justify-center bg-success font-semibold text-white">
              Success
            </div>

            <div className="p-3 text-sm">
              Stock & Success Status
            </div>

          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-surface">

            <div className="flex h-28 items-center justify-center bg-danger font-semibold text-white">
              Danger
            </div>

            <div className="p-3 text-sm">
              Error & Sale Status
            </div>

          </div>

        </div>

      </Section>

      {/* Buttons */}

      <Section title="Button Components">

        <div className="rounded-xl border border-border bg-surface p-6">

          <div className="flex flex-wrap items-center gap-3">

            <Button>
              <ShoppingCart size={18} />
              Add to Cart
            </Button>

            <Button variant="secondary">
              Buy Now
            </Button>

            <Button variant="outline">
              View Details
            </Button>

            <Button variant="ghost">
              <Heart size={18} />
              Wishlist
            </Button>

            <Button variant="danger">
              Remove
            </Button>

            <Button variant="success">
              Confirm Order
            </Button>

            <Button loading>
              Processing
            </Button>

            <Button disabled>
              Out of Stock
            </Button>

          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">

            <Button size="sm">
              Small
            </Button>

            <Button size="md">
              Medium
            </Button>

            <Button size="lg">
              Large
            </Button>

            <Button
              size="icon"
              aria-label="Continue"
            >
              <ArrowRight size={20} />
            </Button>

          </div>

        </div>

      </Section>

      {/* Form Components */}

      <Section title="Form Components">

        <div className="grid gap-6 rounded-xl border border-border bg-surface p-6 md:grid-cols-2">

          <Input
            label="Full Name"
            placeholder="Enter your name"
            autoComplete="name"
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="Enter email"
            autoComplete="email"
            startIcon={
              <Mail size={17} />
            }
            required
          />

          <Input
            label="Product Search"
            placeholder="Search products..."
            startIcon={
              <Search size={17} />
            }
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="01XXXXXXXXX"
            autoComplete="tel"
            error="Please enter a valid phone number."
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter password"
            autoComplete="new-password"
            hint="Use a strong password."
          />

          <Input
            label="Disabled Input"
            placeholder="Not available"
            disabled
          />

        </div>

      </Section>

      {/* Badges */}

      <Section title="Product & Status Badges">

        <div className="flex flex-wrap gap-3 rounded-xl border border-border bg-surface p-6">

          <Badge variant="success">
            In Stock
          </Badge>

          <Badge variant="danger">
            Out of Stock
          </Badge>

          <Badge variant="sale">
            -20%
          </Badge>

          <Badge variant="primary">
            New Arrival
          </Badge>

          <Badge variant="warning">
            Low Stock
          </Badge>

          <Badge variant="outline">
            Featured
          </Badge>

          <Badge>
            Processing
          </Badge>

        </div>

      </Section>

      {/* Responsive Grid */}

      <Section
        title="Responsive Product Grid"
        subtitle="6 desktop / 4 tablet / 2 mobile"
        viewAllUrl="/test-woocommerce"
      >

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">

          {Array.from(
            { length: 12 },
            (_, index) => (

              <div
                key={index}
                className="overflow-hidden rounded-lg border border-border bg-surface"
              >

                <div className="aspect-square bg-slate-100" />

                <div className="p-3">

                  <div className="mb-2 h-3 w-full rounded bg-slate-200" />

                  <div className="mb-3 h-3 w-2/3 rounded bg-slate-200" />

                  <p className="font-bold text-foreground">
                    ৳1,250.00
                  </p>

                  <Button
                    size="sm"
                    fullWidth
                    className="mt-3"
                  >
                    Add to Cart
                  </Button>

                </div>

              </div>

            ),
          )}

        </div>

      </Section>

    </main>
  );
}

export default function DesignTestPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center">
          Loading design system...
        </div>
      }
    >
      <DesignTestContent />
    </Suspense>
  );
}