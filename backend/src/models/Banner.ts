import { Schema, model } from "mongoose";

// Same fields as the admin's banner model (read only here)
const bannerSchema = new Schema(
  {
    image: String,
    imageName: String,
    // Optional: shown on the photo, the name as its title and the description as a line under it
    name: String,
    description: String,
    order: Number,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Banner = model("Banner", bannerSchema);
