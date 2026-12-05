import {
  createHmac,
  randomUUID,
} from "node:crypto";

const secret =
  process.env.TECHBAZAR_WEBHOOK_SECRET;

if (
  !secret ||
  !/^[a-f0-9]{64}$/i.test(secret)
) {
  throw new Error(
    "Valid TECHBAZAR_WEBHOOK_SECRET is required.",
  );
}

const event = process.argv[2]
  ?? "product.updated";

const endpoint =
  "http://localhost:3000/api/revalidate";

const timestamp = String(
  Math.floor(Date.now() / 1000),
);

const eventId = randomUUID();

const body = JSON.stringify({
  event,

  source:
    "techbazar-headless-connector",

  object_id: 0,
});

const signedPayload =
  `${timestamp}.${eventId}.${body}`;

const signature = createHmac(
  "sha256",
  secret,
)
  .update(signedPayload, "utf8")
  .digest("hex");

const headers = {
  "Content-Type": "application/json",

  "X-TBHC-Timestamp": timestamp,

  "X-TBHC-Event-ID": eventId,

  "X-TBHC-Signature":
    `sha256=${signature}`,
};

async function test(
  label,
  requestHeaders,
  requestBody,
  expectedStatus,
) {
  const response = await fetch(
    endpoint,
    {
      method: "POST",

      headers: requestHeaders,

      body: requestBody,

      signal:
        AbortSignal.timeout(15000),
    },
  );

  const result =
    await response.json();

  console.log(`\n${label}`);

  console.log(
    "HTTP Status:",
    response.status,
  );

  console.log(
    JSON.stringify(result, null, 2),
  );

  if (
    response.status !== expectedStatus
  ) {
    process.exitCode = 1;
  }

  return result;
}

// Test 1: Valid signature.
await test(
  "TEST 1: Valid webhook",
  headers,
  body,
  200,
);

// Test 2: Duplicate event.
const duplicate = await test(
  "TEST 2: Duplicate webhook",
  headers,
  body,
  200,
);

if (duplicate.duplicate !== true) {
  process.exitCode = 1;
}

// Test 3: Invalid signature.
await test(
  "TEST 3: Invalid signature",
  {
    ...headers,

    "X-TBHC-Signature":
      `sha256=${"0".repeat(64)}`,
  },
  body,
  401,
);

// Test 4: Modified request body.
await test(
  "TEST 4: Modified payload",
  headers,
  JSON.stringify({
    event: "cache.purge_all",

    source:
      "techbazar-headless-connector",

    object_id: 0,
  }) + " ",
  401,
);

// Test 5: Expired timestamp.
const expiredTimestamp = String(
  Math.floor(Date.now() / 1000) - 600,
);

const expiredId = randomUUID();

const expiredSignature = createHmac(
  "sha256",
  secret,
)
  .update(
    `${expiredTimestamp}.${expiredId}.${body}`,
    "utf8",
  )
  .digest("hex");

await test(
  "TEST 5: Expired request",
  {
    ...headers,

    "X-TBHC-Timestamp":
      expiredTimestamp,

    "X-TBHC-Event-ID":
      expiredId,

    "X-TBHC-Signature":
      `sha256=${expiredSignature}`,
  },
  body,
  401,
);

console.log(
  process.exitCode
    ? "\nSome webhook tests failed."
    : "\nAll webhook tests passed.",
);