import "server-only";

import { z } from "zod";

const envSchema = z
  .object({
    APP_ENV: z
      .enum(["development", "staging", "production"])
      .default("development"),

    NEXT_PUBLIC_SITE_NAME: z.string().min(1).default("TechBazar"),

    NEXT_PUBLIC_SITE_URL: z.url(),

    WORDPRESS_URL: z.url().refine(
      (value) => new URL(value).protocol === "https:",
      "WordPress URL must use HTTPS",
    ),

    WOOCOMMERCE_CONSUMER_KEY: z.string().default(""),

    WOOCOMMERCE_CONSUMER_SECRET: z.string().default(""),

    ENABLE_SEARCH_INDEXING: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
  })
  .superRefine((data, ctx) => {
    if (
      data.APP_ENV === "production" &&
      new URL(data.NEXT_PUBLIC_SITE_URL).protocol !== "https:"
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_SITE_URL"],
        message: "Production website must use HTTPS",
      });
    }

    const hasKey = Boolean(data.WOOCOMMERCE_CONSUMER_KEY);
    const hasSecret = Boolean(data.WOOCOMMERCE_CONSUMER_SECRET);

    if (hasKey !== hasSecret) {
      ctx.addIssue({
        code: "custom",
        path: ["WOOCOMMERCE_CONSUMER_KEY"],
        message: "WooCommerce key and secret must be configured together",
      });
    }

    if (
      data.APP_ENV !== "production" &&
      data.ENABLE_SEARCH_INDEXING
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["ENABLE_SEARCH_INDEXING"],
        message: "Search indexing is not allowed outside production",
      });
    }
  });

const parsedEnv = envSchema.safeParse({
  APP_ENV: process.env.APP_ENV,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  WORDPRESS_URL: process.env.WORDPRESS_URL,
  WOOCOMMERCE_CONSUMER_KEY:
    process.env.WOOCOMMERCE_CONSUMER_KEY,
  WOOCOMMERCE_CONSUMER_SECRET:
    process.env.WOOCOMMERCE_CONSUMER_SECRET,
  ENABLE_SEARCH_INDEXING: process.env.ENABLE_SEARCH_INDEXING,
});

if (!parsedEnv.success) {
  const errors = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid environment configuration:\n${errors}`);
}

export const env = Object.freeze(parsedEnv.data);