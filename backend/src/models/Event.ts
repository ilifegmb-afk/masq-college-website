import { Schema, model } from "mongoose";

// Same fields as the admin's event model (read only here)
const eventSchema = new Schema(
  {
    eventName: String,
    image: String,
    imageName: String,
    description: String,
    // Short labels shown as coloured chips on the event card, e.g. "Cultural". Optional: the admin's model
    // needs this field too before events can have tags.
    tags: [String],
    // The Events page's Category filter, e.g. "Workshop", and Department filter, e.g. "Commerce" (left empty for
    // college-wide events). Optional: the admin's model needs these fields too before events can have them.
    category: String,
    department: String,
    // Photos from the event, shown in the gallery on its page. Optional: the admin's model needs this field too
    // before events can have photos.
    gallery: [String],
    // Who can take part, one point each, shown under Eligibility on the event's page. Optional: the admin's model
    // needs this field too.
    eligibility: [String],
    eventDate: { type: Date, required: true },
    expiryDate: Date,
    document: String,
    documentName: String,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Event = model("Event", eventSchema);
