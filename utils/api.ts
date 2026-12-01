import { supabase } from "./supabase/client";
import { projectId, publicAnonKey } from "./supabase/info";

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-6f9abc70`;

interface ApiOptions {
  method?: "GET" | "POST";
  body?: unknown;
  /** Bearer token to send. Defaults to the public anon key. */
  token?: string;
}

/** Calls the Second Half backend, e.g. apiRequest("/suggestions", { token }). */
export function apiRequest(path: string, { method = "GET", body, token = publicAnonKey }: ApiOptions = {}) {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  return fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** The signed-in user's session, or null when nobody is signed in. */
export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}
