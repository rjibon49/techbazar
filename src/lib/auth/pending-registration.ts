import "server-only";

import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

import type {
  NextRequest,
  NextResponse,
} from "next/server";

import { z } from "zod";

import { env } from "@/config/env";
import { AuthError } from "./errors";

import {
  authSessionTokenSchema,
  emailSchema,
} from "./schemas";

// ==========================================
// Pending Registration Configuration
// ==========================================

const secure = env.APP_ENV !== "development";

const COOKIE = secure
  ? "__Host-techbazar_pending_registration"
  : "techbazar_pending_registration";

const TTL = 86400;
const COOLDOWN = 60;

const contextSchema = z.object({
  token: authSessionTokenSchema,
  email: emailSchema,

  issuedAt: z.number()
    .int()
    .positive(),

  lastRequestedAt: z.number()
    .int()
    .positive(),
}).strict();

type RegistrationContext =
  z.infer<typeof contextSchema>;

const nowSeconds = () =>
  Math.floor(Date.now() / 1000);

// ==========================================
// Cookie Signing Secret
// ==========================================

function signingKey(): Buffer {
  const secret =
    process.env.TECHBAZAR_REGISTRATION_COOKIE_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/.test(secret)
  ) {
    throw new AuthError("AUTH_UNAVAILABLE");
  }

  return Buffer.from(secret, "hex");
}

function sign(payload: string): string {
  return createHmac("sha256", signingKey())
    .update("techbazar:pending-registration:v2:")
    .update(payload)
    .digest("hex");
}

function verifySignature(
  payload: string,
  signature: string,
): boolean {
  if (!/^[a-f0-9]{64}$/.test(signature)) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(sign(payload), "hex"),
  );
}

// ==========================================
// Cookie Configuration
// ==========================================

function cookieOptions() {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
  };
}

// ==========================================
// Registration Availability
// ==========================================

export function assertPendingRegistrationEnabled(): void {
  if (
    process.env.NODE_ENV !== "development" ||
    env.APP_ENV === "production" ||
    process.env.TECHBAZAR_REGISTRATION_ENABLED !== "true" ||
    process.env.TECHBAZAR_VERIFICATION_ENABLED !== "true"
  ) {
    throw new AuthError("AUTH_UNAVAILABLE");
  }

  // Fail before creating a pending database record
  // if cookie signing is not configured.

  signingKey();
}

// ==========================================
// Create Registration Context
// ==========================================

export function createRegistrationContext(
  email: string,
): RegistrationContext {
  const now = nowSeconds();

  return contextSchema.parse({
    token: randomBytes(32).toString("base64url"),
    email: email.trim().toLowerCase(),
    issuedAt: now,
    lastRequestedAt: now,
  });
}

// ==========================================
// Read Signed Registration Context
// ==========================================

export function readRegistrationContext(
  request: NextRequest,
): RegistrationContext | null {
  const raw =
    request.cookies.get(COOKIE)?.value;

  if (!raw || raw.length > 1200) {
    return null;
  }

  const parts = raw.split(".");

  if (
    parts.length !== 2 ||
    !/^[A-Za-z0-9_-]+$/.test(parts[0])
  ) {
    return null;
  }

  const [payload, signature] = parts;

  if (!verifySignature(payload, signature)) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(
      Buffer.from(payload, "base64url")
        .toString("utf8"),
    );

    const parsed = contextSchema.safeParse(value);

    if (!parsed.success) {
      return null;
    }

    const context = parsed.data;
    const now = nowSeconds();

    if (
      context.issuedAt > now ||
      context.issuedAt + TTL <= now ||
      context.lastRequestedAt < context.issuedAt ||
      context.lastRequestedAt > now
    ) {
      return null;
    }

    return context;
  } catch {
    return null;
  }
}

// ==========================================
// Require Registration Session
// ==========================================

export function requireRegistrationContext(
  request: NextRequest,
  email: string,
): RegistrationContext {
  const context = readRegistrationContext(request);

  if (
    !context ||
    context.email !== email.trim().toLowerCase()
  ) {
    throw new AuthError(
      "INVALID_VERIFICATION_CODE",
    );
  }

  return context;
}

// ==========================================
// Set Signed Registration Cookie
// ==========================================

export function setRegistrationCookie(
  response: NextResponse,
  context: RegistrationContext,
): void {
  const validated = contextSchema.parse(context);

  const payload = Buffer.from(
    JSON.stringify(validated),
    "utf8",
  ).toString("base64url");

  const maxAge = Math.max(
    0,
    validated.issuedAt + TTL - nowSeconds(),
  );

  response.cookies.set({
    name: COOKIE,
    value: `${payload}.${sign(payload)}`,
    ...cookieOptions(),
    maxAge,
  });
}

// ==========================================
// Clear Registration Cookie
// ==========================================

export function clearRegistrationCookie(
  response: NextResponse,
): void {
  response.cookies.set({
    name: COOKIE,
    value: "",
    ...cookieOptions(),
    maxAge: 0,
    expires: new Date(0),
  });
}

// ==========================================
// Record Verification Request
// ==========================================

export function markVerificationRequested(
  context: RegistrationContext,
): RegistrationContext {
  return {
    ...context,
    lastRequestedAt: nowSeconds(),
  };
}

// ==========================================
// Resend Cooldown
// ==========================================

export function registrationResendAfter(
  context: RegistrationContext,
): number {
  return Math.max(
    0,
    Math.min(
      COOLDOWN,
      context.lastRequestedAt + COOLDOWN - nowSeconds(),
    ),
  );
}