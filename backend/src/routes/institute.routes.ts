import { Router } from "express";
import instituteController from "../controllers/institute.controller.js";

const router = Router();

router.get("/", instituteController.getInstitute);
router.get("/logo", instituteController.getLogo);

export default router;
