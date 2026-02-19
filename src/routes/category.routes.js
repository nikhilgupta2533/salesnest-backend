import express from "express";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
} from "../controllers/category.controller.js";

import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect); // All routes require login

router.route("/")
  .post(authorize("admin"), createCategory)
  .get(getCategories);

router.route("/:id")
  .put(authorize("admin"), updateCategory)
  .delete(authorize("admin"), deleteCategory);

export default router;
