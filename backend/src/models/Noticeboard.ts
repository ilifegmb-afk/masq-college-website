import { Schema, model } from "mongoose";

// Same fields as the admin's noticeboard model (read only here)
const noticeboardSchema = new Schema(
  {
    // "students", "staff" or "downloads": the noticeboard's group button it is listed under
    category: String,
    noticeName: String,
    description: String,
    noticeDate: Date,
    // Off the home page from this moment; still listed on the Noticeboard page.
    expiryDate: Date,
    // The uploaded file's public path on the admin server (/uploads/noticeboard/...) and its original file name
    document: String,
    documentName: String,
    // Optional photo or poster (/uploads/noticeboard/....webp), shown in place of the date in the lists
    coverImage: String,
    isActive: Boolean,
    showOnHomePage: Boolean,
  },
  { timestamps: true },
);

export const Noticeboard = model("Noticeboard", noticeboardSchema);
