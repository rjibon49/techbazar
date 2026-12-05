import "server-only";

const EVENT_TTL_MS = 11 * 60 * 1000;

const MAX_EVENTS = 10000;

const processedEvents = new Map<
  string,
  number
>();

export function claimWebhookEvent(
  eventId: string,
): "accepted" | "duplicate" | "full" {
  const now = Date.now();

  for (const [id, expiresAt] of processedEvents) {
    if (expiresAt <= now) {
      processedEvents.delete(id);
    }
  }

  if (processedEvents.has(eventId)) {
    return "duplicate";
  }

  if (
    processedEvents.size >= MAX_EVENTS
  ) {
    return "full";
  }

  processedEvents.set(
    eventId,
    now + EVENT_TTL_MS,
  );

  return "accepted";
}

export function releaseWebhookEvent(
  eventId: string,
): void {
  processedEvents.delete(eventId);
}