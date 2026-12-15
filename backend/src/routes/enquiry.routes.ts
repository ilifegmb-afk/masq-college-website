import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import enquiryController from "../controllers/enquiry.controller.js";

const router = Router();

// At most 5 contact form messages per 15 minutes from one address; the next ones are turned away (and not saved).
const sendLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    code: "rate",
    message: "You have sent several messages in a short time. Please try again later.",
  },
});

router.get("/token", enquiryController.getFormToken);
router.post("/", sendLimit, enquiryController.createEnquiry);

export default router;
