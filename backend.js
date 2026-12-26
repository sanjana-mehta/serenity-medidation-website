import { createClient } from "@supabase/supabase-js";
const url =
  import.meta.env.VITE_SUPABASE_URL || window.location.origin + "/centre-api";
export const db = createClient(
  url,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "local-preview",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);
export const photoUrl = (id) =>
  db.storage.from("centre-images").getPublicUrl(id + ".webp").data.publicUrl;
export async function result(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
export function friendly(error) {
  if (/invalid login/i.test(error.message))
    return "The email or password is incorrect.";
  if (/already registered/i.test(error.message))
    return "This email is already registered. Please sign in.";
  if (/failed to fetch|network|json|gateway|unavailable/i.test(error.message))
    return "The centre could not be reached. Please try again.";
  if (/check constraint|invalid input/i.test(error.message))
    return "Please check your details and try again.";
  return error.message || "Something went wrong. Please try again.";
}
