import Product from "../models/Product.js";
import Category from "../models/Category.js";

// CREATE PRODUCT (Admin Only)
export const createProduct = async (req, res) => {
  try {
    const { name, price, category, stock, description } = req.body;

    // Validate category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const product = await Product.create({
      name,
      price,
      category,
      stock,
      description,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET PRODUCTS (Pagination + Search + Category Filter)
import asyncHandler from "../utils/asyncHandler.js";

export const getProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 10;

  const search = req.query.search || "";
  const category = req.query.category;
  const minPrice = req.query.minPrice;
  const maxPrice = req.query.maxPrice;
  const sortBy = req.query.sortBy;

  const query = {
    isActive: true,
    name: { $regex: search, $options: "i" },
  };

  // Category Filter
  if (category) {
    query.category = category;
  }

  // Price Filter
  if (minPrice || maxPrice) {
    query.price = {};

    if (minPrice) {
      query.price.$gte = Number(minPrice);
    }

    if (maxPrice) {
      query.price.$lte = Number(maxPrice);
    }
  }

  // Sorting
  let sortOption = { createdAt: -1 };

  if (sortBy === "price_asc") {
    sortOption = { price: 1 };
  }

  if (sortBy === "price_desc") {
    sortOption = { price: -1 };
  }

  const total = await Product.countDocuments(query);

  const products = await Product.find(query)
    .populate("category", "name")
    .sort(sortOption)
    .skip((page - 1) * pageSize)
    .limit(pageSize);

  res.json({
    success: true,
    data: products,
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  });
});

// GET SINGLE PRODUCT
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category");

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { category } = req.body;

    // If category is being updated, validate it
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({ message: "Invalid category ID" });
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).populate("category");

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  product.isActive = false;
  await product.save();

  res.json({
    success: true,
    message: "Product deactivated successfully",
  });
};
