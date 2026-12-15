import type { Request, Response } from "express";
import { Enquiry } from "../models/Enquiry.js";
import { checkFormToken, newFormToken } from "../services/formToken.js";
import { spamReasons } from "../services/spamCheck.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX = { name: 100, email: 254, phone: 20, subject: 100, message: 1000, homepage: 200, userAgent: 300 };

/** A text field from the form, trimmed and cut to its longest allowed length. */
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// GET /api/enquiries/token: the ticket the contact form sends back with the message (see services/formToken.ts).
const getFormToken = (_req: Request, res: Response) => {
  res.set("Cache-Control", "no-store");
  res.json({ token: newFormToken() });
};

// POST /api/enquiries: the contact form.
// Every message that passes the basic checks is saved, labelled "genuine" or "spam" with the reasons. The answer is
// the same either way, so a bot cannot tell it was caught.
const createEnquiry = async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;

  const ticket = checkFormToken(body.token);
  if (!ticket.ok) {
    res.status(400).json({ code: "token", message: "The form has expired. Please send it again." });
    return;
  }

  const name = text(body.name, MAX.name);
  const email = text(body.email, MAX.email);
  const phone = text(body.phone, MAX.phone);
  const subject = text(body.subject, MAX.subject);
  const message = text(body.message, MAX.message);
  const homepage = text(body.homepage, MAX.homepage); // the hidden trap box: people leave it empty

  const errors: Record<string, string> = {};
  const phoneDigits = phone.replace(/\D/g, "").length;
  if (name.length < 2) errors.name = "Please enter your name.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Please enter a valid email address.";
  if (phoneDigits < 10 || phoneDigits > 13) errors.phone = "Please enter a valid phone number.";
  if (!subject) errors.subject = "Please choose a subject.";
  if (message.length < 10) errors.message = "Please write a few words about your enquiry.";
  if (Object.keys(errors).length) {
    res.status(400).json({ code: "invalid", message: "Please check the form.", errors });
    return;
  }

  const reasons: string[] = [];
  if (homepage) reasons.push("Hidden trap box was filled");
  if (ticket.tooFast) reasons.push(`Sent ${(ticket.elapsedMs / 1000).toFixed(1)} s after the form opened`);
  reasons.push(...spamReasons({ name, subject, message }));
  const repeat = await Enquiry.exists({ phone, message, createdAt: { $gte: new Date(Date.now() - DAY_MS) } });
  if (repeat) reasons.push("Same message from this phone within 24 hours");

  await Enquiry.create({
    name,
    ...(email ? { email } : {}),
    phone,
    subject,
    message,
    label: reasons.length ? "spam" : "genuine",
    spamReasons: reasons,
    ...(req.ip ? { ip: req.ip } : {}),
    userAgent: text(req.get("user-agent"), MAX.userAgent),
  });

  res.status(201).json({ ok: true });
};

export default { getFormToken, createEnquiry };
