import "server-only";

import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import { AuthError } from "./errors";

// ==========================================
// Account Resource Types
// ==========================================

export type AccountResource =
  | "cart"
  | "wishlist";

// ==========================================
// Retrieve Account Scope Secret
// ==========================================

function getScopeSecret(): Buffer {
  const secret =
    process.env
      .TECHBAZAR_ACCOUNT_SCOPE_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/.test(secret)
  ) {
    throw new AuthError(
      "AUTH_UNAVAILABLE",
    );
  }

  return Buffer.from(
    secret,
    "hex",
  );
}

// ==========================================
// Generate Resource-Specific Session Scope
// ==========================================

export function createAccountScope(
  resource: AccountResource,

  token: string,

  revision: number,
): string {
  if (
    !Number.isSafeInteger(revision) ||
    revision < 0
  ) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return createHmac(
    "sha256",

    getScopeSecret(),
  )
    .update(
      JSON.stringify([
        "techbazar:account-scope:v1",

        resource,

        token,

        revision,
      ]),
    )
    .digest("hex");
}

// ==========================================
// Validate Account Scope
// ==========================================

export function assertAccountScope(
  resource: AccountResource,

  supplied: string,

  token: string,

  revision: number,
): void {
  if (
    !/^[a-f0-9]{64}$/.test(
      supplied,
    )
  ) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  const expected =
    createAccountScope(
      resource,

      token,

      revision,
    );

  if (
    !timingSafeEqual(
      Buffer.from(supplied, "hex"),

      Buffer.from(expected, "hex"),
    )
  ) {
    throw new AuthError(
      "ACCOUNT_DATA_CONFLICT",
    );
  }
}