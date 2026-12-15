import { createHmac, timingSafeEqual } from "node:crypto";

// The contact form's "ticket": the time the form was opened, signed with a secret so it cannot be faked.
// When the form is sent, the ticket tells how long the visitor took. A person needs several seconds; a bot, almost none.

const MIN_FILL_MS = 3_000;
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

const sign = (issuedAt: string) => createHmac("sha256", process.env.JWT_SECRET ?? "").update(`enquiry:${issuedAt}`).digest("base64url");

/** A new ticket for a form that has just been opened. */
export const newFormToken = (): string => {
  const issuedAt = Date.now().toString();
  return `${issuedAt}.${sign(issuedAt)}`;
};

export type TokenCheck =
  | { ok: true; tooFast: boolean; elapsedMs: number }
  | { ok: false; reason: "missing" | "invalid" | "expired" };

/** Whether a sent ticket is real, and whether the form was sent too quickly after it was opened. */
export const checkFormToken = (token: unknown): TokenCheck => {
  if (typeof token !== "string" || !token) return { ok: false, reason: "missing" };

  const [issuedAt = "", signature = ""] = token.split(".");
  const expected = Buffer.from(sign(issuedAt));
  const given = Buffer.from(signature);
  if (!/^\d+$/.test(issuedAt) || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return { ok: false, reason: "invalid" };
  }

  const elapsedMs = Date.now() - Number(issuedAt);
  if (elapsedMs > MAX_AGE_MS) return { ok: false, reason: "expired" };
  return { ok: true, tooFast: elapsedMs < MIN_FILL_MS, elapsedMs };
};
