import { createServerFn } from "@tanstack/react-start";
import { quoteSchema } from "./quote";
import { notifyOwnerOfRequest, saveQuoteRequest } from "./quote.server";

export const sendQuoteRequest = createServerFn({ method: "POST" })
  .inputValidator((data) => quoteSchema.parse(data))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const ok = await saveQuoteRequest(data, id);
    // The visitor's answer depends on the stored request only, never on the e-mail.
    if (ok) await notifyOwnerOfRequest(data, id);
    return { ok };
  });
