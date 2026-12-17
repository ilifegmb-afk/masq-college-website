import { Router } from "express";
import departmentController from "../controllers/department.controller.js";

const router = Router();

router.get("/", departmentController.getDepartments);
router.get("/:slug", departmentController.getDepartment);

export default router;
