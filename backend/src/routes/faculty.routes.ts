import { Router } from "express";
import facultyController from "../controllers/faculty.controller.js";

const router = Router();

router.get("/", facultyController.getFacultyList);
router.get("/:id", facultyController.getFacultyMember);

export default router;
