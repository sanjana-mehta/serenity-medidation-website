import { randomBytes, createHmac } from "node:crypto";
import { writeFileSync } from "node:fs";
const secret = randomBytes(48).toString("hex");
const enc = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
function jwt(role) {
  const prefix =
    enc({ alg: "HS256", typ: "JWT" }) +
    "." +
    enc({
      role,
      iss: "supabase",
      exp: Math.floor(Date.now() / 1000) + 5 * 365 * 86400,
    });
  return (
    prefix +
    "." +
    createHmac("sha256", secret).update(prefix).digest("base64url")
  );
}
writeFileSync(
  ".env.local-stack",
  [
    "DB_PASSWORD=" + randomBytes(24).toString("hex"),
    "JWT_SECRET=" + secret,
    "ANON_KEY=" + jwt("anon"),
    "SERVICE_KEY=" + jwt("service_role"),
    "SITE_URL=" + (process.argv[2] || "http://localhost:3000"),
  ].join("\n") + "\n",
  { mode: 0o600, flag: "wx" },
);
