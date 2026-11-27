import type {
  AddSubscriberToGroupResponse,
  CreateSubscriberResponse,
  GetSubscriberResponse,
  SubscriberInput,
} from "./types";

const subscribersUrl = "https://api.sender.net/v2/subscribers";

export function createSenderClient(token: string, signal: AbortSignal) {
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  function request(path: string, body?: object) {
    return fetch(`${subscribersUrl}${path}`, {
      method: body ? "POST" : "GET",
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  }

  async function getSubscriber(email: string) {
    const response = await request(`/${encodeURIComponent(email)}`);
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(
        `Sender.net subscriber lookup failed (${response.status})`,
      );
    }

    const { data }: GetSubscriberResponse = await response.json();
    return {
      id: data.id,
      emailStatus: data.status.email,
      groupIds: data.subscriber_tags.map(({ id }) => id),
    };
  }

  async function createSubscriber(subscriber: SubscriberInput, groupId: string) {
    const response = await request("", {
      ...subscriber,
      groups: [groupId],
      trigger_automation: false,
    });
    if (!response.ok) {
      throw new Error(
        `Sender.net subscriber creation failed (${response.status})`,
      );
    }

    const { success, data }: CreateSubscriberResponse = await response.json();
    if (!success) {
      throw new Error("Sender.net did not confirm subscriber creation");
    }
    return data.id;
  }

  async function addSubscriberToGroup(email: string, groupId: string) {
    const response = await request(`/groups/${encodeURIComponent(groupId)}`, {
      subscribers: [email],
      trigger_automation: false,
    });
    if (!response.ok) {
      throw new Error(
        `Sender.net group assignment failed (${response.status})`,
      );
    }

    const { success, message }: AddSubscriberToGroupResponse =
      await response.json();
    if (!success || message.subscribers_added_to_group.length === 0) {
      throw new Error("Sender.net did not confirm group assignment");
    }
  }

  return { getSubscriber, createSubscriber, addSubscriberToGroup };
}
