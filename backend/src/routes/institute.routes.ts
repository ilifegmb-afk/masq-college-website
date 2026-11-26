import { Router } from "express";
import instituteController from "../controllers/institute.controller.js";

const router = Router();

router.get("/", instituteController.getInstitute);

export default router;
