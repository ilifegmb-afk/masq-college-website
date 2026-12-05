import type { Request, Response } from "express";
import { Institute } from "../models/Institute.js";
import { InstituteTemplate } from "../models/InstituteTemplate.js";

// GET /api/institute
const getInstitute = async (_req: Request, res: Response) => {
  const institute = await Institute.findOne({ configKey: "main", isActive: true });

  if (!institute) {
    res.status(404).json({ message: "Institute not found. Save the institute settings in the admin first." });
    return;
  }

  // The colours are kept in the institute's template
  const template = await InstituteTemplate.findOne({ _id: institute.template, isActive: true });

  // The logo file lives on the admin server
  const logoUrl = institute.logo ? process.env.ADMIN_URL + institute.logo : "/logo.png";
  // Without a favicon of its own, the browser tab shows the logo
  const faviconUrl = institute.favicon ? process.env.ADMIN_URL + institute.favicon : logoUrl;

  res.json({
    // from the database
    id: institute._id.toString(),
    name: institute.name,
    shortName: institute.shortName,
    logoUrl,
    faviconUrl,
    status: institute.status,
    // May hold several lines (e.g. the sponsoring society, then the NAAC grade); the header shows each on its own line.
    accreditation: institute.accreditation,
    colors: {
      primary: template?.colors?.primary,
      secondary: template?.colors?.secondary,
    },
    address: {
      line1: institute.address,
      city: institute.city,
      state: institute.state,
      country: institute.country,
      postalCode: institute.postalCode,
    },
    contact: {
      phone: institute.phone,
      email: institute.email,
    },

    // hardcoded
    slug: "masq-college",
    tagline: "Learn. Lead. Succeed.",
    description:
      "We are always in search of talented and motivated people. Join a college where learning goes beyond the classroom.",
    socials: [
      { platform: "facebook", url: "https://www.facebook.com/" },
      { platform: "x", url: "https://x.com/" },
      { platform: "instagram", url: "https://www.instagram.com/" },
      { platform: "linkedin", url: "https://www.linkedin.com/" },
      { platform: "youtube", url: "https://www.youtube.com/" },
    ],
    currency: "INR",
    locale: "en-IN",
  });
};

export default { getInstitute };
