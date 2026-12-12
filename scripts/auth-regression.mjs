import assert from "node:assert/strict";

// ==========================================
// Regression Test Configuration
// ==========================================

const base = new URL(
  process.env.TB_QA_BASE_URL ??
    "http://localhost:3000",
);

if (
  process.env.TB_QA_STAGING_CONFIRM !== "YES"
) {
  throw new Error(
    "Set TB_QA_STAGING_CONFIRM=YES after verifying the isolated staging backend.",
  );
}

if (
  !["localhost", "127.0.0.1", "[::1]"]
    .includes(base.hostname)
) {
  throw new Error(
    "This regression script accepts localhost only.",
  );
}

const accounts = [
  {
    name: "Customer A",
    identifier: process.env.TB_QA_A_EMAIL,
    password: process.env.TB_QA_A_PASSWORD,
  },
  {
    name: "Customer B",
    identifier: process.env.TB_QA_B_EMAIL,
    password: process.env.TB_QA_B_PASSWORD,
  },
];

for (const account of accounts) {
  assert.ok(
    account.identifier && account.password,
    `Missing test credentials for ${account.name}`,
  );
}

assert.notEqual(
  accounts[0].identifier.toLowerCase(),
  accounts[1].identifier.toLowerCase(),
  "Two different staging accounts are required.",
);

const testWishlist =
  process.env.TB_QA_ACCOUNT_APIS === "YES";

let passed = 0;
let failed = 0;

// ==========================================
// Private HTTP Client
// ==========================================

async function request(
  path,
  options = {},
) {
  const {
    method = "GET",
    body,
    cookie,
    authHeader = true,
    origin = base.origin,
  } = options;

  const response = await fetch(
    new URL(path, base),
    {
      method,
      redirect: "manual",
      cache: "no-store",

      headers: {
        Accept: "application/json",

        ...(authHeader
          ? { "X-TechBazar-Auth": "1" }
          : {}),

        ...(method !== "GET"
          ? { Origin: origin }
          : {}),

        ...(body !== undefined
          ? {
              "Content-Type":
                "application/json",
            }
          : {}),

        ...(cookie
          ? { Cookie: cookie }
          : {}),
      },

      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),

      signal: AbortSignal.timeout(45000),
    },
  );

  let data = null;

  const contentType =
    response.headers.get("content-type") ?? "";

  if (
    contentType.includes("application/json")
  ) {
    data = await response.json();
  }

  return {
    status: response.status,
    headers: response.headers,
    data,
  };
}

// ==========================================
// Test Runner
// ==========================================

async function test(name, execute) {
  try {
    await execute();

    passed += 1;
    console.log(`[PASS] ${name}`);

    return true;
  } catch {
    failed += 1;
    console.error(`[FAIL] ${name}`);

    return false;
  }
}

function assertPrivateResponse(response) {
  const cache =
    response.headers.get("cache-control") ?? "";

  assert.match(cache, /no-store/i);
  assert.match(cache, /private/i);
}

function getAuthCookie(response) {
  const cookies =
    response.headers.getSetCookie();

  const cookie = cookies.find(
    (value) =>
      /^(?:__Host-)?techbazar_auth_session=/.test(
        value,
      ),
  );

  assert.ok(cookie);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  assert.match(cookie, /Path=\//i);

  return cookie.split(";")[0];
}

const sessions = [];

try {
  // ========================================
  // Guest and Request Security
  // ========================================

  await test(
    "Guest session is unauthenticated",
    async () => {
      const result = await request(
        "/api/auth/session",
      );

      assert.equal(result.status, 200);
      assert.equal(
        result.data.authenticated,
        false,
      );

      assertPrivateResponse(result);
    },
  );

  await test(
    "Missing authentication request header is rejected",
    async () => {
      const result = await request(
        "/api/auth/session",
        { authHeader: false },
      );

      assert.equal(result.status, 400);
    },
  );

  await test(
    "Cross-origin authentication mutation is rejected",
    async () => {
      const result = await request(
        "/api/auth/logout",
        {
          method: "POST",
          origin: "https://invalid.example",
        },
      );

      assert.equal(result.status, 403);
    },
  );

  // ========================================
  // Login and Session Persistence
  // ========================================

  for (const account of accounts) {
    await test(
      `${account.name} login`,
      async () => {
        const result = await request(
          "/api/auth/login",
          {
            method: "POST",
            body: {
              identifier: account.identifier,
              password: account.password,
              rememberMe: false,
            },
          },
        );

        // Track issued cookies for cleanup.
        if (result.status === 200) {
          const rawCookie =
            result.headers.getSetCookie().find(
              (value) =>
                /^(?:__Host-)?techbazar_auth_session=/.test(
                  value,
                ),
            );

          if (rawCookie) {
            sessions.push({
              name: account.name,
              cookie: rawCookie.split(";")[0],
              ownerId: result.data?.customer?.id,
            });
          }
        }

        assert.equal(result.status, 200);
        assert.equal(
          result.data.authenticated,
          true,
        );

        assert.equal(
          result.data.customer.role,
          "customer",
        );

        assert.ok(
          Number.isSafeInteger(
            result.data.customer.id,
          ),
        );

        assert.equal(
          "token" in result.data,
          false,
        );

        assertPrivateResponse(result);
        getAuthCookie(result);
      },
    );
  }

  for (const session of sessions) {
    await test(
      `${session.name} session persistence`,
      async () => {
        const result = await request(
          "/api/auth/session",
          { cookie: session.cookie },
        );

        assert.equal(result.status, 200);
        assert.equal(
          result.data.authenticated,
          true,
        );

        assert.equal(
          result.data.customer.id,
          session.ownerId,
        );

        assertPrivateResponse(result);
      },
    );
  }

  if (sessions.length === 2) {
    await test(
      "Separate customer identities",
      async () => {
        assert.notEqual(
          sessions[0].ownerId,
          sessions[1].ownerId,
        );
      },
    );
  }

  // ========================================
  // Optional Account Wishlist Verification
  // ========================================

  if (testWishlist) {
    await test(
      "Unauthenticated wishlist access rejected",
      async () => {
        const result = await request(
          "/api/account/wishlist",
        );

        assert.equal(result.status, 401);
      },
    );

    for (const session of sessions) {
      await test(
        `${session.name} wishlist ownership`,
        async () => {
          const result = await request(
            "/api/account/wishlist",
            { cookie: session.cookie },
          );

          assert.equal(result.status, 200);

          assert.equal(
            result.data.ownerId,
            session.ownerId,
          );

          assert.ok(
            Array.isArray(result.data.items),
          );

          assert.match(
            result.data.scope,
            /^[a-f0-9]{64}$/,
          );

          assertPrivateResponse(result);

          session.wishlistScope =
            result.data.scope;
        },
      );
    }

    if (
      sessions.length === 2 &&
      sessions[0].wishlistScope
    ) {
      await test(
        "Cross-account wishlist scope rejected",
        async () => {
          const result = await request(
            "/api/account/wishlist",
            {
              method: "POST",
              cookie: sessions[1].cookie,

              // No products are added or removed.
              body: {
                action: "merge",
                productIds: [],
                scope:
                  sessions[0].wishlistScope,
              },
            },
          );

          assert.equal(result.status, 409);
        },
      );
    }
  }

  // ========================================
  // Logout and Session Revocation
  // ========================================

  for (const session of sessions) {
    await test(
      `${session.name} logout`,
      async () => {
        const result = await request(
          "/api/auth/logout",
          {
            method: "POST",
            cookie: session.cookie,
          },
        );

        assert.equal(result.status, 200);
        assert.equal(result.data.success, true);
      },
    );

    await test(
      `${session.name} revoked session rejected`,
      async () => {
        const result = await request(
          "/api/auth/session",
          { cookie: session.cookie },
        );

        assert.equal(result.status, 200);
        assert.equal(
          result.data.authenticated,
          false,
        );
      },
    );
  }
} finally {
  for (const session of sessions) {
    try {
      await request(
        "/api/auth/logout",
        {
          method: "POST",
          cookie: session.cookie,
        },
      );
    } catch {
      // A failed cleanup must not expose credentials.
      console.error(
        `[WARNING] Cleanup unavailable for ${session.name}`,
      );
    }
  }
}

console.log("\nAuthentication Regression Summary");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (
  failed > 0 ||
  sessions.length !== 2
) {
  process.exitCode = 1;
}