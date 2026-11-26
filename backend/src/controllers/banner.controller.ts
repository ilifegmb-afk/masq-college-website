import type { Request, Response } from "express";
import { Banner } from "../models/Banner.js";

// GET /api/banners
const getBanners = async (_req: Request, res: Response) => {
  // Lowest order number first
  const banners = await Banner.find({ isActive: true, image: { $ne: "" } }).sort({ order: 1, _id: 1 });

  // Same shape as the hero in frontend/src/data/home.ts, plus the order number
  res.json({
    slides: banners.map((banner) => ({
      id: banner._id.toString(),
      order: banner.order,
      imageUrl: `${process.env.ADMIN_URL}${banner.image}`,
      alt: "MASQ College banner", // hardcoded
    })),
  });
};

export default { getBanners };
