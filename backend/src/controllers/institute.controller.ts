import type { Request, Response } from "express";
import { Institute } from "../models/Institute.js";

// GET /api/institute
const getInstitute = async (_req: Request, res: Response) => {
  const institute = await Institute.findOne({ configKey: "main", isActive: true });

  if (!institute) {
    res.status(404).json({ message: "Institute not found. Save the institute settings in the admin first." });
    return;
  }

  // The logo file lives on the admin server
  const logoUrl = institute.logo ? process.env.ADMIN_URL + institute.logo : "/logo.png";

  res.json({
    // from the database
    id: institute._id.toString(),
    name: institute.name,
    shortName: institute.shortName,
    logoUrl,
    address: {
      line1: institute.address,
      city: institute.city,
      state: institute.state,
      country: institute.country,
      postalCode: "620021", // hardcoded
    },
    contact: {
      phone: institute.phone,
      email: institute.email,
    },

    // hardcoded
    slug: "masq-college",
    tagline: "Learn. Lead. Succeed.",
    status: "Autonomous",
    accreditation: 'Accredited with "A" Grade by NAAC | Affiliated to Your University',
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
