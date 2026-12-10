import "server-only";

import type {
  NextRequest,
} from "next/server";

import {
  AuthError,
} from "@/lib/auth/errors";

import {
  getAuthToken,
  hasAuthCookie,
} from "@/lib/auth/session";

import {
  getWordPressAuthSession,
} from "@/lib/auth/wordpress";

import type {
  Customer,
} from "@/lib/auth/schemas";

// ==========================================
// Cart Owner Types
// ==========================================

export type CartOwner =
  | {
      kind: "guest";
    }
  | {
      kind: "customer";

      customer: Customer;

      authToken: string;
    };

// ==========================================
// Resolve Authoritative Cart Owner
// ==========================================

export async function resolveCartOwner(
  request: NextRequest,
): Promise<CartOwner> {
  const token =
    getAuthToken(request);

  // A malformed authentication cookie
  // must not silently become a guest
  // account-cart request.

  if (!token) {
    if (hasAuthCookie(request)) {
      throw new AuthError(
        "SESSION_EXPIRED",
      );
    }

    return {
      kind: "guest",
    };
  }

  // Authentication must be verified
  // against the WordPress session service.

  const session =
    await getWordPressAuthSession(
      token,
    );

  if (!session.authenticated) {
    throw new AuthError(
      "SESSION_EXPIRED",
    );
  }

  return {
    kind: "customer",

    customer: session.customer,

    authToken: token,
  };
}

// ==========================================
// Require Authenticated Cart Owner
// ==========================================

export async function requireCustomerCartOwner(
  request: NextRequest,
) {
  const owner =
    await resolveCartOwner(
      request,
    );

  if (owner.kind !== "customer") {
    throw new AuthError(
      "AUTH_REQUIRED",
    );
  }

  return owner;
}
