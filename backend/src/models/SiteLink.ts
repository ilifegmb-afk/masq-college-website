import { Schema, model } from "mongoose";

// Same fields as the admin's site link model (read only here). Each item belongs to one link list (`menu`), and the
// links of a group (a nav bar dropdown, a footer column) point to it through `parent`.
const siteLinkSchema = new Schema(
  {
    menu: String,
    parent: { type: Schema.Types.ObjectId, default: null },
    kind: String, // "link" | "group"
    label: String,
    linkType: String, // "internal" (a page of this site) | "external" (another website)
    href: String,
    icon: String,
    description: String,
    badge: String,
    openInNewTab: Boolean,
    searchable: Boolean,
    panel: String,
    source: String,
    order: Number,
    isActive: Boolean,
  },
  { timestamps: true },
);

export const SiteLink = model("SiteLink", siteLinkSchema);
