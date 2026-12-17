import { Router } from "express";
import noticeController from "../controllers/notice.controller.js";

const router = Router();

router.get("/home", noticeController.getHomeNotices);
router.get("/announcements", noticeController.getAnnouncements);
router.get("/announcements/:id/document", noticeController.downloadAnnouncement);
router.get("/noticeboard", noticeController.getNoticeboard);
router.get("/noticeboard/:id/document", noticeController.downloadNotice);

export default router;
