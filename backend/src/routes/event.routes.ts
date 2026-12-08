import { Router } from "express";
import eventController from "../controllers/event.controller.js";

const router = Router();

router.get("/", eventController.getEvents);
router.get("/:id", eventController.getEvent);

export default router;
