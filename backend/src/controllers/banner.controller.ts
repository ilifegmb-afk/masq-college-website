import type { Request, Response } from "express";
import type { Types } from "mongoose";
import { Banner } from "../models/Banner.js";

interface BannerDoc {
  _id: Types.ObjectId;
  image?: string | null;
  name?: string | null;
  description?: string | null;
  order?: number | null;
}

// GET /api/banners: the switched-on banners, lowest order number first.
const getBanners = async (_req: Request, res: Response) => {
  const banners = await Banner.find({ isActive: true, image: { $nin: [null, ""] } })
    .sort({ order: 1, _id: 1 })
    .select("image name description order")
    .lean<BannerDoc[]>();

  // Same shape as HeroSlide in frontend/src/types/home.ts. A banner's name and description are sent only when filled
  // in: the slider shows them on the photo, and a banner with neither as a plain photo.
  res.json({
    slides: banners.map((banner) => {
      const title = banner.name?.trim();
      const text = banner.description?.trim();

      return {
        id: banner._id.toString(),
        order: banner.order ?? 0,
        imageUrl: `${process.env.ADMIN_URL}${banner.image}`,
        alt: title || "MASQ College banner",
        ...(title ? { title } : {}),
        ...(text ? { text } : {}),
      };
    }),
  });
};

export default { getBanners };
