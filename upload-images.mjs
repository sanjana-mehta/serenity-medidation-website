import { readFile, readdir } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
const local = process.env.SUPABASE_URL === undefined;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_KEY;
if (!key) throw new Error("Set the server-side Storage upload credential.");
const client = local
  ? null
  : createClient(process.env.SUPABASE_URL, key, {
      auth: { persistSession: false },
    });
for (const name of await readdir("public/images")) {
  if (!name.endsWith(".webp")) continue;
  const body = await readFile("public/images/" + name);
  if (local) {
    const res = await fetch(
      "http://127.0.0.1:55433/object/centre-images/" + name,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "image/webp",
          "x-upsert": "true",
          "Cache-Control": "3600",
        },
        body,
      },
    );
    if (!res.ok) throw new Error(name + ": " + (await res.text()));
  } else {
    const { error } = await client.storage
      .from("centre-images")
      .upload(name, body, {
        upsert: true,
        contentType: "image/webp",
        cacheControl: "3600",
      });
    if (error) throw error;
  }
}
console.log("Centre photographs uploaded to Supabase Storage.");
