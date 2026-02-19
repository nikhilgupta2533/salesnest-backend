import express from "express";
import { body, param, query } from "express-validator";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from "../controllers/product.controller.js";

import { protect, authorize } from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.js";

const router = express.Router();

// All routes require login
router.use(protect);

/*
==============================
CREATE PRODUCT (Admin Only)
==============================
*/
router.post(
  "/",
  authorize("admin"),
  [
    body("name")
      .notEmpty()
      .withMessage("Product name is required"),

    body("price")
      .isNumeric()
      .withMessage("Price must be a number"),

    body("stock")
      .optional()
      .isNumeric()
      .withMessage("Stock must be a number"),

    body("category")
      .notEmpty()
      .withMessage("Category ID is required")
  ],
  validate,
  createProduct
);


/*
==============================
GET PRODUCTS (Pagination + Search)
==============================
*/
router.get(
  "/",
  [
    query("page")
      .optional()
      .isNumeric()
      .withMessage("Page must be a number"),

    query("pageSize")
      .optional()
      .isNumeric()
      .withMessage("Page size must be a number")
  ],
  validate,
  getProducts
);


/*
==============================
GET SINGLE PRODUCT
==============================
*/
router.get(
  "/:id",
  [
    param("id")
      .isMongoId()
      .withMessage("Invalid product ID")
  ],
  validate,
  getProductById
);


/*
==============================
UPDATE PRODUCT (Admin Only)
==============================
*/
router.put(
  "/:id",
  authorize("admin"),
  [
    param("id")
      .isMongoId()
      .withMessage("Invalid product ID"),

    body("price")
      .optional()
      .isNumeric()
      .withMessage("Price must be a number"),

    body("stock")
      .optional()
      .isNumeric()
      .withMessage("Stock must be a number")
  ],
  validate,
  updateProduct
);


/*
==============================
DELETE PRODUCT (Admin Only)
==============================
*/
router.delete(
  "/:id",
  authorize("admin"),
  [
    param("id")
      .isMongoId()
      .withMessage("Invalid product ID")
  ],
  validate,
  deleteProduct
);

export default router;
