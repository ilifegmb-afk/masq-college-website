import { Schema, model } from "mongoose";

// The admin's institute template (read only here); only the colours the website uses
const instituteTemplateSchema = new Schema(
  {
    colors: {
      primary: String,
      secondary: String,
    },
    isActive: Boolean,
  },
  { timestamps: true },
);

export const InstituteTemplate = model("InstituteTemplate", instituteTemplateSchema);
