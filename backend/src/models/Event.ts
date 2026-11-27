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
    eventDate: { type: Date, required: true },
    expiryDate: Date,
    document: String,
    documentName: String,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Event = model("Event", eventSchema);
