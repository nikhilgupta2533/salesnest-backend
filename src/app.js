import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import productRoutes from "./routes/product.routes.js";
import orderRoutes from "./routes/order.routes.js";
import errorHandler from "./middleware/error.middleware.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

const app = express();

// Security
app.use(helmet());
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}
app.use("/api/v1/dashboard", dashboardRoutes);
// Rate limit
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
  })
);

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/orders", orderRoutes);


// Health check
app.get("/", (req, res) => {
  res.json({ message: "SalesNest API running..." });
});

// Error handler (always last)
app.use(errorHandler);

export default app;
