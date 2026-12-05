import type { Request, Response } from "express";
import { Event } from "../models/Event.js";

const TIME_ZONE = "Asia/Kolkata";

// GET /api/events
const getEvents = async (_req: Request, res: Response) => {
  // Active events that have not expired, soonest first
  const events = await Event.find({
    isActive: true,
    $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }],
  }).sort({ eventDate: 1 });

  // Same shape as the events list in frontend/src/data/home.ts
  res.json({
    items: events.map((event) => ({
      id: event._id.toString(),
      title: event.eventName,
      imageUrl: `${process.env.ADMIN_URL}${event.image}`,
      date: event.eventDate.toLocaleDateString("en-CA", { timeZone: TIME_ZONE }), // 2026-12-10
      time: event.eventDate.toLocaleTimeString("en-IN", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" }),
      href: event.document ? `${process.env.ADMIN_URL}${event.document}` : "/events", // the event's document
      location: "MASQ College Auditorium", // hardcoded
      description: event.description || undefined,
      tags: event.tags,
      category: event.category || undefined,
      department: event.department || undefined,
    })),
  });
};

export default { getEvents };
