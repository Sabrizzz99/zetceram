import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { notifyOwner } from "@lovable.dev/email-js";
import { ownerNotice, type QuoteRequest } from "./quote";

/** Stores a request as an anonymous visitor: the table only allows inserts, never reads. */
export async function saveQuoteRequest(input: QuoteRequest, id: string): Promise<boolean> {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { error } = await client.from("quote_requests").insert({
    id,
    request_type: input.requestType,
    name: input.name,
    company: input.company,
    job_title: input.jobTitle,
    phone: input.phone,
    email: input.email,
    wilaya: input.wilaya,
    commune: input.commune,
    project_type: input.projectType,
    surface_m2: input.surfaceM2,
    products: input.products,
    timeline: input.timeline,
    message: input.message,
  });
  if (error) console.error("quote_requests insert failed", error.message);
  return !error;
}

/** E-mails the project's owner about a stored sample or technical-sheet request; other request types send nothing. */
export async function notifyOwnerOfRequest(input: QuoteRequest, id: string): Promise<void> {
  const notice = ownerNotice(input);
  if (!notice) return;
  await notifyOwner(
    { subject: notice.subject, text: notice.text, ...(input.email ? { replyTo: input.email } : {}) },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `request-${id}` },
  );
}
