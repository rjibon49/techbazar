"use client";

import { useState } from "react";

import {
  ShoppingCart,
  Menu,
  SlidersHorizontal,
  Eye,
} from "lucide-react";

import { toast } from "sonner";

import Button from "@/components/ui/Button";

import Modal from "@/components/ui/Modal";

import Drawer from "@/components/ui/Drawer";

import Select from "@/components/ui/Select";

import Accordion from "@/components/ui/Accordion";

import Spinner from "@/components/ui/Spinner";

import QuantitySelector from
  "@/components/ui/QuantitySelector";

import ErrorState from
  "@/components/shared/ErrorState";

import EmptyState from
  "@/components/shared/EmptyState";

const sortOptions = [
  {
    value: "latest",
    label: "Latest Products",
  },
  {
    value: "price-asc",
    label: "Price: Low to High",
  },
  {
    value: "price-desc",
    label: "Price: High to Low",
  },
  {
    value: "popular",
    label: "Best Selling",
  },
  {
    value: "rating",
    label: "Top Rated",
  },
];

const accordionItems = [
  {
    id: "electrical",
    title: "Electrical",
    content: (
      <div className="space-y-2">
        <p>Circuit Breaker</p>
        <p>Contactors</p>
        <p>Switches</p>
        <p>Relays</p>
      </div>
    ),
  },
  {
    id: "arduino",
    title: "Arduino",
    content: (
      <div className="space-y-2">
        <p>Arduino Boards</p>
        <p>Development Boards</p>
        <p>Accessories</p>
      </div>
    ),
  },
  {
    id: "robotics",
    title: "Robotics",
    content: (
      <div className="space-y-2">
        <p>Motors</p>
        <p>Motor Drivers</p>
        <p>Robot Kits</p>
      </div>
    ),
  },
];

export default function UIPlayground() {
  const [modalOpen, setModalOpen] =
    useState(false);

  const [drawer, setDrawer] =
    useState<
      "cart" | "menu" | "filters" | null
    >(null);

  const [sort, setSort] =
    useState("latest");

  const [quantity, setQuantity] =
    useState(1);

  return (
    <div className="space-y-8">

      {/* Modal & Drawer Tests */}

      <section className="rounded-xl border border-border bg-surface p-6">

        <h2 className="mb-5 text-xl font-bold">

          Modal & Drawer Components

        </h2>

        <div className="flex flex-wrap gap-3">

          <Button
            onClick={() => setModalOpen(true)}
          >
            <Eye size={18} />
            Open Modal
          </Button>

          <Button
            variant="secondary"
            onClick={() => setDrawer("cart")}
          >
            <ShoppingCart size={18} />
            Cart Drawer
          </Button>

          <Button
            variant="outline"
            onClick={() => setDrawer("menu")}
          >
            <Menu size={18} />
            Mobile Menu
          </Button>

          <Button
            variant="outline"
            onClick={() => setDrawer("filters")}
          >
            <SlidersHorizontal size={18} />
            Filter Drawer
          </Button>

        </div>

      </section>

      {/* Form Components */}

      <section className="rounded-xl border border-border bg-surface p-6">

        <h2 className="mb-5 text-xl font-bold">

          Form Components

        </h2>

        <div className="grid gap-6 md:grid-cols-2">

          <div>

            <Select
              label="Sort Products"
              options={sortOptions}
              value={sort}
              onValueChange={setSort}
            />

            <p className="mt-3 text-xs text-muted">

              Selected value: {sort}

            </p>

          </div>

          <div>

            <p className="mb-2 text-sm font-medium">

              Product Quantity

            </p>

            <QuantitySelector
              value={quantity}
              onChange={setQuantity}
              min={1}
              max={10}
            />

            <p className="mt-3 text-xs text-muted">

              Selected quantity: {quantity}

            </p>

          </div>

        </div>

      </section>

      {/* Accordion */}

      <section className="rounded-xl border border-border bg-surface p-6">

        <h2 className="mb-4 text-xl font-bold">

          Category Accordion

        </h2>

        <Accordion
          items={accordionItems}
          defaultOpen={["electrical"]}
        />

      </section>

      {/* Notifications */}

      <section className="rounded-xl border border-border bg-surface p-6">

        <h2 className="mb-5 text-xl font-bold">

          Toast Notifications

        </h2>

        <div className="flex flex-wrap gap-3">

          <Button
            variant="success"
            onClick={() =>
              toast.success(
                "Success notification test",
              )
            }
          >
            Success
          </Button>

          <Button
            variant="danger"
            onClick={() =>
              toast.error(
                "Error notification test",
              )
            }
          >
            Error
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              toast.info(
                "Information notification test",
              )
            }
          >
            Information
          </Button>

        </div>

      </section>

      {/* Loading Components */}

      <section className="rounded-xl border border-border bg-surface p-6">

        <h2 className="mb-5 text-xl font-bold">

          Loading Components

        </h2>

        <div className="flex items-center gap-8">

          <Spinner size="sm" />

          <Spinner size="md" />

          <Spinner size="lg" />

          <Button loading>

            Processing

          </Button>

        </div>

      </section>

      {/* Empty & Error States */}

      <section className="grid gap-5 md:grid-cols-2">

        <EmptyState
          title="Your cart is empty"
          description="Cart empty state preview."
        />

        <ErrorState
          title="Unable to load products"
          description="Example error state for testing."
          onRetry={() =>
            toast.info("Retry button test")
          }
        />

      </section>

      {/* Modal */}

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Product Quick View"
        description="Reusable product preview dialog."
        size="lg"
      >

        <div className="grid gap-6 md:grid-cols-2">

          <div className="aspect-square rounded-lg bg-slate-100" />

          <div>

            <h3 className="text-xl font-bold">

              Example Product

            </h3>

            <p className="mt-4 text-2xl font-bold text-primary">

              ৳1,250.00

            </p>

            <p className="mt-4 text-sm text-muted">

              This is a demonstration of the modal component.

            </p>

            <Button
              className="mt-5"
              fullWidth
              onClick={() =>
                setModalOpen(false)
              }
            >

              Close Preview

            </Button>

          </div>

        </div>

      </Modal>

      {/* Cart Drawer */}

      <Drawer
        open={drawer === "cart"}
        onOpenChange={(open) => {
          if (!open) setDrawer(null);
        }}
        title="Shopping Cart"
        side="right"
        size="md"
        footer={
          <Button
            fullWidth
            onClick={() => setDrawer(null)}
          >
            Continue Shopping
          </Button>
        }
      >

        <EmptyState
          title="Your cart is empty"
          description="Actual cart integration will be added in Phase 10."
        />

      </Drawer>

      {/* Mobile Navigation */}

      <Drawer
        open={drawer === "menu"}
        onOpenChange={(open) => {
          if (!open) setDrawer(null);
        }}
        title="Categories"
        side="left"
        size="sm"
      >

        <Accordion
          items={accordionItems}
        />

      </Drawer>

      {/* Product Filters */}

      <Drawer
        open={drawer === "filters"}
        onOpenChange={(open) => {
          if (!open) setDrawer(null);
        }}
        title="Product Filters"
        side="left"
        size="sm"
        footer={
          <Button
            fullWidth
            onClick={() => setDrawer(null)}
          >
            Close Filters
          </Button>
        }
      >

        <Select
          label="Sort Products"
          options={sortOptions}
          value={sort}
          onValueChange={setSort}
        />

        <div className="mt-5">

          <Accordion
            items={accordionItems}
          />

        </div>

      </Drawer>

    </div>
  );
}