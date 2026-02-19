import express from "express";
import { getDashboardStats } from "../controllers/dashboard.controller.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);
router.get("/stats", authorize("admin"), getDashboardStats);

export default router;
