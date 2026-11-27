import { createSenderClient } from "./client";
import type { SubscriberInput } from "./types";

const subscriptionTimeoutMs = 3_000;

type SubscriptionSource = "homepage" | "booking";
type SubscriptionResult =
  | { outcome: "subscribed"; subscriptionId: string }
  | { outcome: "suppressed" };

export async function subscribeToNewsletter(
  source: SubscriptionSource,
  subscriber: SubscriberInput,
): Promise<SubscriptionResult> {
  const token = process.env.SENDER_NET_ACCESS_TOKEN;
  const groupId =
    source === "homepage"
      ? process.env.SENDER_HOMEPAGE_GROUP_ID
      : process.env.SENDER_STUDENTS_GROUP_ID;
  if (!token || !groupId) {
    throw new Error(`Sender.net is not configured for ${source} subscriptions`);
  }

  const client = createSenderClient(
    token,
    AbortSignal.timeout(subscriptionTimeoutMs),
  );

  const existing = await client.getSubscriber(subscriber.email);
  if (!existing) {
    const subscriptionId = await client.createSubscriber(subscriber, groupId);
    return { outcome: "subscribed", subscriptionId };
  }
  if (existing.emailStatus !== "active") {
    return { outcome: "suppressed" };
  }
  if (!existing.groupIds.includes(groupId)) {
    await client.addSubscriberToGroup(subscriber.email, groupId);
  }
  return { outcome: "subscribed", subscriptionId: existing.id };
}
