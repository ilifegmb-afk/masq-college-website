import { Schema, model } from "mongoose";

// Same fields as the admin's announcement model (read only here)
const announcementSchema = new Schema(
  {
    announcementName: String,
    description: String,
    announcementDate: Date,
    // Off the home page from this moment; still listed on the Announcements page.
    expiryDate: Date,
    // The uploaded file's public path on the admin server (/uploads/announcements/...) and its original file name
    document: String,
    documentName: String,
    // Optional photo or poster (/uploads/announcements/....webp), shown in place of the date in the lists
    coverImage: String,
    isActive: Boolean,
    showOnHomePage: Boolean,
  },
  { timestamps: true },
);

export const Announcement = model("Announcement", announcementSchema);
