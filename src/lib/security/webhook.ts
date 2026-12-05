import "server-only";

import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

const MAX_CLOCK_SKEW_SECONDS = 300;

interface VerifyWebhookOptions {
  rawBody: string;
  signature: string;
  timestamp: string;
  eventId: string;
}

export function verifyWebhookSignature({
  rawBody,
  signature,
  timestamp,
  eventId,
}: VerifyWebhookOptions): boolean {
  const secret =
    process.env.TECHBAZAR_WEBHOOK_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/i.test(secret)
  ) {
    return false;
  }

  if (!/^\d{10}$/.test(timestamp)) {
    return false;
  }

  if (
    !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(
      eventId,
    )
  ) {
    return false;
  }

  const timestampNumber = Number(timestamp);

  const now = Math.floor(
    Date.now() / 1000,
  );

  if (
    Math.abs(now - timestampNumber) >
    MAX_CLOCK_SKEW_SECONDS
  ) {
    return false;
  }

  if (
    !/^sha256=[a-f0-9]{64}$/i.test(
      signature,
    )
  ) {
    return false;
  }

  const signedPayload =
    `${timestamp}.${eventId}.${rawBody}`;

  const expectedSignature = createHmac(
    "sha256",
    secret,
  )
    .update(signedPayload, "utf8")
    .digest("hex");

  const receivedSignature =
    signature.slice(7);

  const expectedBuffer = Buffer.from(
    expectedSignature,
    "hex",
  );

  const receivedBuffer = Buffer.from(
    receivedSignature,
    "hex",
  );

  if (
    expectedBuffer.length !==
    receivedBuffer.length
  ) {
    return false;
  }

  return timingSafeEqual(
    expectedBuffer,
    receivedBuffer,
  );
}