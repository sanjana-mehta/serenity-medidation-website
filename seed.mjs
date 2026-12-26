import { writeFileSync } from "node:fs";
import { instructors, programs, eventTemplates } from "../src/content.js";
const quote = (v) =>
  typeof v === "number" ? v : "'" + String(v).replaceAll("'", "''") + "'";
const insert = (table, row) => {
  const cols = Object.keys(row);
  return (
    "insert into public." +
    table +
    " (" +
    cols.join(",") +
    ") values (" +
    Object.values(row).map(quote).join(",") +
    ") on conflict (id) do update set " +
    cols
      .filter((k) => k !== "id")
      .map((k) => k + "=excluded." + k)
      .join(",") +
    ";"
  );
};
const rows = [
  ...instructors.map((r) => insert("instructors", r)),
  ...programs.map((r) => insert("programs", r)),
];
for (const { days, time, ...event } of eventTemplates)
  rows.push(
    insert("events", {
      ...event,
      event_time: time,
      event_date: "EVENT_DATE",
    }).replace("'EVENT_DATE'", "current_date+" + days),
  );
writeFileSync(
  new URL("../supabase/seed.sql", import.meta.url),
  rows.join("\n") + "\n",
);
