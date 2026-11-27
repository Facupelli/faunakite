export interface SubscriberInput {
  email: string;
  firstname?: string;
  lastname?: string;
}

export interface GetSubscriberResponse {
  data: {
    id: string;
    status: { email: string };
    subscriber_tags: { id: string }[];
  };
}

export interface CreateSubscriberResponse {
  success: boolean;
  data: { id: string };
}

export interface AddSubscriberToGroupResponse {
  success: boolean;
  message: { subscribers_added_to_group: string[] };
}
