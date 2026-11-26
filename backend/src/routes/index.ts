import { Router } from "express";
import bannerRoutes from "./banner.routes.js";
import eventRoutes from "./event.routes.js";
import instituteRoutes from "./institute.routes.js";

const router = Router();

router.use("/institute", instituteRoutes);
router.use("/banners", bannerRoutes);
router.use("/events", eventRoutes);

export default router;
