import { Router } from "express";
import bannerRoutes from "./banner.routes.js";
import enquiryRoutes from "./enquiry.routes.js";
import eventRoutes from "./event.routes.js";
import instituteRoutes from "./institute.routes.js";
import siteLinkRoutes from "./siteLink.routes.js";

const router = Router();

router.use("/institute", instituteRoutes);
router.use("/site-links", siteLinkRoutes);
router.use("/banners", bannerRoutes);
router.use("/events", eventRoutes);
router.use("/enquiries", enquiryRoutes);

export default router;
