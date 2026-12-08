import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { Event } from "../models/Event.js";

const TIME_ZONE = "Asia/Kolkata";

type EventDocument = InstanceType<typeof Event>;

// Same shape as EventItem in frontend/src/types/home.ts
const toEventItem = (event: EventDocument) => ({
  id: event._id.toString(),
  title: event.eventName,
  imageUrl: `${process.env.ADMIN_URL}${event.image}`,
  date: event.eventDate.toLocaleDateString("en-CA", { timeZone: TIME_ZONE }), // 2026-12-10
  time: event.eventDate.toLocaleTimeString("en-IN", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" }),
  href: `/events/${event._id.toString()}`, // the event's own page on the website
  documentUrl: event.document ? `${process.env.ADMIN_URL}${event.document}` : undefined, // e.g. the brochure PDF
  location: "MASQ College Auditorium", // hardcoded
  description: event.description || undefined,
  tags: event.tags,
  category: event.category || undefined,
  department: event.department || undefined,
  eligibility: event.eligibility,
  gallery: event.gallery?.map((path) => `${process.env.ADMIN_URL}${path}`),
});

// GET /api/events
const getEvents = async (_req: Request, res: Response) => {
  // Active events that have not expired, soonest first
  const events = await Event.find({
    isActive: true,
    $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }],
  }).sort({ eventDate: 1 });

  res.json({ items: events.map(toEventItem) });
};

// GET /api/events/:id
// Any active event, also once it has expired, so its page (and photos) stay up after the event.
const getEvent = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  const event = isValidObjectId(id) ? await Event.findOne({ _id: id, isActive: true }) : null;
  if (!event) {
    res.status(404).json({ message: "Event not found" });
    return;
  }
  res.json(toEventItem(event));
};

export default { getEvents, getEvent };
