import { Router } from "express";
import siteLinkController from "../controllers/siteLink.controller.js";

const router = Router();

router.get("/", siteLinkController.getSiteLinks);

export default router;
