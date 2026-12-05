import { Schema, model } from "mongoose";

// Same fields as the admin's institute model (read only here)
const instituteSchema = new Schema(
  {
    configKey: String,
    name: String,
    shortName: String,
    logo: String,
    favicon: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    status: String,
    accreditation: String,
    template: { type: Schema.Types.ObjectId, ref: "InstituteTemplate" },
    isActive: Boolean,
  },
  { timestamps: true },
);

export const Institute = model("Institute", instituteSchema);
