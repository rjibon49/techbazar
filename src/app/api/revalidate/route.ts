import { NextResponse } from "next/server";

import { revalidateTag } from "next/cache";

import { z } from "zod";

import {
  WEBHOOK_EVENTS,
  EVENT_CACHE_TAGS,
} from "@/lib/cache/events";

import {
  verifyWebhookSignature,
} from "@/lib/security/webhook";

import {
  claimWebhookEvent,
  releaseWebhookEvent,
} from "@/lib/security/webhook-replay";

const MAX_BODY_BYTES = 8192;

const webhookSchema = z
  .object({
    event: z.enum(WEBHOOK_EVENTS),

    source: z.literal(
      "techbazar-headless-connector",
    ),

    object_id: z
      .number()
      .int()
      .nonnegative()
      .optional(),
  })
  .strict();

function json(
  data: Record<string, unknown>,
  status = 200,
) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control": "no-store",
    },
  });
}

async function readLimitedBody(
  request: Request,
): Promise<string> {
  const reader = request.body?.getReader();

  if (!reader) {
    return "";
  }

  const chunks: Uint8Array[] = [];

  let total = 0;

  try {
    while (true) {
      const { done, value } =
        await reader.read();

      if (done) {
        break;
      }

      total += value.byteLength;

      if (total > MAX_BODY_BYTES) {
        await reader.cancel();

        throw new Error("BODY_TOO_LARGE");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks).toString(
    "utf8",
  );
}

export async function POST(
  request: Request,
) {
  const contentType =
    request.headers.get("content-type") ??
    "";

  if (
    !contentType
      .toLowerCase()
      .startsWith("application/json")
  ) {
    return json(
      {
        status: "error",
        message: "Unsupported content type",
      },
      415,
    );
  }

  const signature =
    request.headers.get(
      "x-tbhc-signature",
    ) ?? "";

  const timestamp =
    request.headers.get(
      "x-tbhc-timestamp",
    ) ?? "";

  const eventId =
    request.headers.get(
      "x-tbhc-event-id",
    ) ?? "";

  if (
    !signature ||
    !timestamp ||
    !eventId
  ) {
    return json(
      {
        status: "error",
        message: "Unauthorized",
      },
      401,
    );
  }

  let rawBody: string;

  try {
    rawBody = await readLimitedBody(request);
  } catch {
    return json(
      {
        status: "error",
        message: "Invalid or oversized body",
      },
      413,
    );
  }

  const verified = verifyWebhookSignature({
    rawBody,
    signature,
    timestamp,
    eventId,
  });

  if (!verified) {
    return json(
      {
        status: "error",
        message: "Unauthorized",
      },
      401,
    );
  }

  let payload: unknown;

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json(
      {
        status: "error",
        message: "Invalid JSON",
      },
      400,
    );
  }

  const parsed =
    webhookSchema.safeParse(payload);

  if (!parsed.success) {
    return json(
      {
        status: "error",
        message: "Invalid webhook payload",
      },
      400,
    );
  }

  const claim =
    claimWebhookEvent(eventId);

  if (claim === "duplicate") {
    return json({
      status: "ok",
      duplicate: true,
      event_id: eventId,
    });
  }

  if (claim === "full") {
    return json(
      {
        status: "error",
        message: "Temporarily unavailable",
      },
      503,
    );
  }

  const { event } = parsed.data;

  const tags = EVENT_CACHE_TAGS[event];

  try {
    for (const tag of tags) {
      revalidateTag(tag, {
        expire: 0,
      });
    }

    console.info(
      "[TechBazar Webhook]",
      {
        event,
        eventId,
        tags,
      },
    );

    return json({
      status: "ok",
      event,
      event_id: eventId,
      revalidated: tags,
      timestamp: new Date().toISOString(),
    });
  } catch {
    releaseWebhookEvent(eventId);

    return json(
      {
        status: "error",
        message: "Revalidation failed",
      },
      500,
    );
  }
}