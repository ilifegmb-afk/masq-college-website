import { Schema, model } from "mongoose";

// A message sent with the website's Contact Us form. Every message that reaches the server is kept, labelled
// "genuine" or "spam"; spam ones say why in `spamReasons`, so a real enquiry that looked like spam can still be found.
// In MongoDB Compass: collection `enquiries`, filter { label: "spam" }.
const enquirySchema = new Schema(
  {
    name: { type: String, required: true },
    email: String, // optional
    phone: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    label: { type: String, enum: ["genuine", "spam"], required: true, index: true },
    spamReasons: { type: [String], default: [] }, // e.g. "Hidden trap box was filled"
    ip: String, // the sender's address
    userAgent: String, // the sender's browser
  },
  { timestamps: true },
);

// For the repeat check: the same phone and message in the last day.
enquirySchema.index({ phone: 1, createdAt: -1 });

export const Enquiry = model("Enquiry", enquirySchema);
