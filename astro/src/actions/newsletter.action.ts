import { z } from "astro/zod";
import { ActionError, defineAction } from "astro:actions";
import { subscribeToNewsletter } from "../modules/newsletter/sender-net/subscribe";

const TURNSTILE_NEWSLETTER_SECRET_KEY =
  process.env.TURNSTILE_NEWSLETTER_SECRET_KEY;

export const newsletter = {
  subscribe: defineAction({
    accept: "form",
    input: z.object({
      "cf-turnstile-response": z
        .string()
        .min(1, "Captcha verification required"),
      email: z.string().email("Please enter a valid email address"),
      name: z.string().optional(),
      source: z.string().optional().default("website"),
    }),
    handler: async (input) => {
      const turnstileToken = input["cf-turnstile-response"];

      try {
        const verificationResponse = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              secret: TURNSTILE_NEWSLETTER_SECRET_KEY,
              response: turnstileToken,
            }),
          },
        );

        const verification = await verificationResponse.json();

        if (!verification.success) {
          throw new Error("Captcha verification failed");
        }
      } catch (error) {
        console.error("Turnstile validation error:", error);
        throw new ActionError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Captcha Error",
        });
      }

      try {
        const result = await subscribeToNewsletter("homepage", {
          email: input.email,
          firstname: input.name,
        });
        if (result.outcome === "subscribed") {
          return { success: true, subscriptionId: result.subscriptionId };
        }
      } catch {
        console.error("Homepage newsletter subscription failed");
      }

      throw new ActionError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to subscribe to newsletter. Please try again.",
      });
    },
  }),
};
