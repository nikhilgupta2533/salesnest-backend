# SalesNest Backend – Is Project Mein Kya Kya Kiya Gaya Hai

Yeh document mein **sirf woh sab cheezein likhi hain jo is project mein implement ki gayi hain.** Koi advice ya suggestion nahi — sirf factual list ki humne kya kya kara hai.

---

## 1. Project Identity

- **Project name:** `salesnest-backend` (package.json)
- **Version:** 1.0.0
- **Entry point:** `src/server.js`
- **Module system:** ES modules (`"type": "module"`)

---

## 2. Dependencies (package.json)

**Dependencies:**
- `bcryptjs` ^2.4.3 — password hashing
- `cors` ^2.8.6 — CORS handling
- `dotenv` ^16.4.5 — environment variables
- `express` ^4.19.2 — web framework
- `express-rate-limit` ^7.5.1 — rate limiting
- `express-validator` ^7.3.1 — request validation
- `helmet` ^7.2.0 — security headers
- `jsonwebtoken` ^9.0.2 — JWT create/verify
- `mongoose` ^8.5.0 — MongoDB ODM
- `morgan` ^1.10.1 — HTTP request logging

**DevDependencies:**
- `nodemon` ^3.1.4 — dev server auto-restart

**Scripts:**
- `npm run dev` → `nodemon src/server.js`
- `npm start` → `node src/server.js`

---

## 3. File Structure (Jo Files Banayi Gayi Hain)

```
src/
├── app.js
├── server.js
├── config/
│   └── db.js
├── controllers/
│   ├── auth.controller.js
│   ├── category.controller.js
│   ├── product.controller.js
│   ├── order.controller.js
│   └── dashboard.controller.js
├── middleware/
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   └── validate.js
├── models/
│   ├── User.js
│   ├── Category.js
│   ├── Product.js
│   └── Order.js
├── routes/
│   ├── auth.routes.js
│   ├── category.routes.js
│   ├── product.routes.js
│   ├── order.routes.js
│   └── dashboard.routes.js
└── utils/
    ├── asyncHandler.js
    └── generateToken.js
```

---

## 4. server.js Mein Kya Kiya Hai

- `dotenv.config()` call kiya hai.
- `app` import kiya hai `./app.js` se.
- `connectDB` import kiya hai `./config/db.js` se.
- `console.log("MONGO URI:", process.env.MONGO_URI)` likha hai.
- `PORT` = `process.env.PORT || 5000` use kiya hai.
- `connectDB()` call kiya hai (await nahi, sync call).
- `app.listen(PORT, ...)` se server start hota hai.
- Listen callback mein `console.log(\`Server running on port ${PORT}\`)` likha hai.

---

## 5. config/db.js Mein Kya Kiya Hai

- `mongoose` import kiya hai.
- `connectDB` async function export kiya hai.
- Usme `mongoose.connect(process.env.MONGO_URI)` call kiya hai.
- Success pe `console.log("MongoDB Connected Successfully")` likha hai.
- Catch block mein `console.error("Database connection failed:", error.message)` aur `process.exit(1)` likha hai.

---

## 6. app.js Mein Kya Kiya Hai

**Imports:**
- express, cors, helmet, morgan, rateLimit
- authRoutes, categoryRoutes, productRoutes, orderRoutes, errorHandler, dashboardRoutes

**Middleware order (jo humne lagaya hai):**
1. `app.use(helmet())`
2. `app.use(cors())`
3. `app.use(express.json())`
4. Conditional: `if (process.env.NODE_ENV === "development")` → `app.use(morgan("dev"))`
5. `app.use("/api/v1/dashboard", dashboardRoutes)` — dashboard routes rate limit se pehle mount kiye
6. `app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }))` — 15 minute window, max 100 requests
7. `app.use("/api/v1/auth", authRoutes)`
8. `app.use("/api/v1/products", productRoutes)`
9. `app.use("/api/v1/categories", categoryRoutes)`
10. `app.use("/api/v1/orders", orderRoutes)`
11. `app.get("/", (req, res) => res.json({ message: "SalesNest API running..." }))`
12. `app.use(errorHandler)` — sabse last

**Export:** `export default app`

---

## 7. Models – Jo Schemas Banaye Gaye Hain

### User (User.js)

- mongoose Schema banaya hai.
- Fields: `name` (String, required), `email` (String, required, unique), `password` (String, required), `role` (String, default `"admin"`).
- Options: `{ timestamps: true }`.
- Export: `mongoose.model("User", userSchema)`.

### Category (Category.js)

- Fields: `name` (String, required, unique, trim), `description` (String, trim), `isActive` (Boolean, default true).
- Options: `{ timestamps: true }`.
- Export: `mongoose.model("Category", categorySchema)`.

### Product (Product.js)

- Fields: `name` (String, required, trim), `description` (String), `price` (Number, required), `stock` (Number, required, default 0), `category` (ObjectId, ref "Category", required), `imageUrl` (String), `isActive` (Boolean, default true).
- Options: `{ timestamps: true }`.
- Export: `mongoose.model("Product", productSchema)`.

### Order (Order.js)

- Fields:
  - `user` (ObjectId, ref "User", required)
  - `items` array: har item me `product` (ObjectId, ref "Product", required), `quantity` (Number, required, min 1), `priceAtPurchase` (Number, required)
  - `totalAmount` (Number, required)
  - `status` (String, enum: "pending", "confirmed", "shipped", "delivered", "cancelled", default "pending")
- Options: `{ timestamps: true }`.
- Export: `mongoose.model("Order", orderSchema)`.

---

## 8. Middleware – Jo Banaya Hai

### auth.middleware.js

- **protect:** Token `req.headers.authorization` se liya — check kiya ki "Bearer " se start hota hai, phir split karke second part token liya. Token nahi to 401 JSON `{ message: "Not authorized, no token" }`. Token pe `jwt.verify(token, process.env.JWT_SECRET)` kiya, decoded ko `req.user` me dala, `next()` call kiya. Verify fail to 401 JSON `{ message: "Token failed" }`.
- **authorize(...roles):** Function return karta hai jo check karta hai `roles.includes(req.user.role)`. Nahi to 403 JSON `{ message: "Forbidden" }`. Haan to `next()`.

### error.middleware.js

- `errorHandler(err, req, res, next)` — `console.error(err)` kiya, `res.status(err.statusCode || 500).json({ success: false, message: err.message || "Server Error" })` bheja. Export default.

### validate.js

- `validationResult` express-validator se import kiya.
- `validate(req, res, next)` — `validationResult(req)` liya. Agar `!errors.isEmpty()` to 400 JSON `{ errors: errors.array() }`. Warna `next()`.

---

## 9. Utils – Jo Banaya Hai

### asyncHandler.js

- `asyncHandler(fn)` — function return karta hai jo `Promise.resolve(fn(req, res, next)).catch(next)` karta hai. Export default.

### generateToken.js

- **generateAccessToken(user):** `jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "15m" })` return kiya.
- **generateRefreshToken(user):** `jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" })` return kiya.

---

## 10. Auth – Routes aur Controller (Jo Kiya Hai)

### auth.routes.js

- Router banaya. Routes:
  - `POST /register` → register (no middleware)
  - `POST /login` → login (no middleware)
  - `POST /refresh` → refreshToken (no middleware)
  - `GET /me` → protect, getMe
- Export default router. Base path app.js me: `/api/v1/auth`.

### auth.controller.js

- **register:** `name`, `email`, `password` req.body se liye. `User.findOne({ email })` — agar existing user to 400 `{ message: "User already exists" }`. Password ko `bcrypt.hash(password, 10)` se hash kiya. `User.create({ name, email, password: hashedPassword })`. `generateAccessToken(user)` aur `generateRefreshToken(user)` call karke tokens liye. User se password hata kar `userData` banaya. 201 me `{ accessToken, refreshToken, user: userData }` bheja. Catch me 500 `{ message: error.message }`.
- **login:** `email`, `password` req.body se. `User.findOne({ email })` — user nahi to 400 "Invalid credentials". `bcrypt.compare(password, user.password)` — match nahi to 400 "Invalid credentials". Phir same as register: dono tokens generate, userData (password exclude), 200 me `{ accessToken, refreshToken, user: userData }`. Catch me 500.
- **getMe:** `res.json({ id: req.user.id, role: req.user.role })` — koi DB call nahi.
- **refreshToken:** `refreshToken` req.body se. Nahi to 401 "No refresh token provided". `jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)` — fail to 403 "Invalid refresh token". Success pe naya token: `jwt.sign({ id: decoded.id }, process.env.JWT_SECRET, { expiresIn: "15m" })`. Response `{ accessToken: newAccessToken }`.

---

## 11. Categories – Routes aur Controller (Jo Kiya Hai)

### category.routes.js

- `router.use(protect)` — sab pe login zaroori.
- `router.route("/").post(authorize("admin"), createCategory).get(getCategories)`
- `router.route("/:id").put(authorize("admin"), updateCategory).delete(authorize("admin"), deleteCategory)`
- Base path: `/api/v1/categories`.

### category.controller.js

- **createCategory:** `name`, `description` req.body. `Category.findOne({ name })` — existing to 400 "Category already exists". `Category.create({ name, description })`. 201 me created category bheja. Catch 500.
- **getCategories:** `Category.find().sort({ createdAt: -1 })`, res.json(categories). Catch 500.
- **updateCategory:** `Category.findByIdAndUpdate(req.params.id, req.body, { new: true })`. Not found to 404 "Category not found". Warna res.json(category). Catch 500.
- **deleteCategory:** `Category.findByIdAndDelete(req.params.id)`. Not found to 404 "Category not found". Warna res.json({ message: "Category deleted successfully" }). Catch 500.

---

## 12. Products – Routes aur Controller (Jo Kiya Hai)

### product.routes.js

- `router.use(protect)` sab pe.
- **POST /** — authorize("admin"), validation chain, validate, createProduct.
  - body("name").notEmpty().withMessage("Product name is required")
  - body("price").isNumeric().withMessage("Price must be a number")
  - body("stock").optional().isNumeric().withMessage("Stock must be a number")
  - body("category").notEmpty().withMessage("Category ID is required")
- **GET /** — query("page").optional().isNumeric(), query("pageSize").optional().isNumeric(), validate, getProducts.
- **GET /:id** — param("id").isMongoId().withMessage("Invalid product ID"), validate, getProductById.
- **PUT /:id** — authorize("admin"), param("id").isMongoId(), body("price").optional().isNumeric(), body("stock").optional().isNumeric(), validate, updateProduct.
- **DELETE /:id** — authorize("admin"), param("id").isMongoId(), validate, deleteProduct.
- Base path: `/api/v1/products`.

### product.controller.js

- **createProduct:** `name`, `price`, `category`, `stock`, `description` req.body. `Category.findById(category)` — nahi to 400 "Invalid category ID". `Product.create({ name, price, category, stock, description })`. 201 me product. Catch 500.
- **getProducts:** asyncHandler use kiya. `page` = parseInt(req.query.page) || 1, `pageSize` = parseInt(req.query.pageSize) || 10. `search` = req.query.search || "", `category`, `minPrice`, `maxPrice`, `sortBy` query se. Query object: `isActive: true`, `name: { $regex: search, $options: "i" }`. Agar category query hai to `query.category = category`. minPrice/maxPrice pe `query.price` me `$gte`/`$lte` set kiye. sortOption default `{ createdAt: -1 }`, sortBy "price_asc" pe `{ price: 1 }`, "price_desc" pe `{ price: -1 }`. `Product.countDocuments(query)`, phir `Product.find(query).populate("category", "name").sort(sortOption).skip((page - 1) * pageSize).limit(pageSize)`. Response: `{ success: true, data: products, page, pageSize, total, totalPages: Math.ceil(total / pageSize) }`.
- **getProductById:** `Product.findById(req.params.id).populate("category")`. Not found to 404 "Product not found". Warna res.json(product). Catch 500.
- **updateProduct:** req.body me agar `category` hai to `Category.findById(category)` — invalid to 400 "Invalid category ID". `Product.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate("category")`. Not found to 404. Warna res.json(product). Catch 500.
- **deleteProduct:** `Product.findById(req.params.id)`. Not found to 404. Warna `product.isActive = false`, `product.save()`. res.json({ success: true, message: "Product deactivated successfully" }).

---

## 13. Orders – Routes aur Controller (Jo Kiya Hai)

### order.routes.js

- `router.use(protect)`.
- `POST /` → createOrder
- `GET /my` → getMyOrders
- `GET /` → authorize("admin"), getAllOrders
- `PATCH /:id/status` → authorize("admin"), updateOrderStatus
- Base path: `/api/v1/orders`.

### order.controller.js

- **createOrder:** `items` req.body. Agar !items ya items.length === 0 to 400 "No items provided". Loop: har item ke liye `mongoose.Types.ObjectId.isValid(item.product)` — invalid to 400 "Invalid product ID". `Product.findById(item.product)` — nahi to 404 "Product not found". `product.stock < item.quantity` to 400 "Insufficient stock for ${product.name}". totalAmount += product.price * item.quantity. product.stock -= item.quantity, product.save(). processedItems me push: { product: product._id, quantity: item.quantity, priceAtPurchase: product.price }. Loop ke baad Order.create({ user: req.user.id, items: processedItems, totalAmount }). 201 me order bheja. Catch 500.
- **getMyOrders:** Order.find({ user: req.user.id }).populate("items.product", "name price").sort({ createdAt: -1 }). res.json(orders).
- **getAllOrders:** Order.find().populate("user", "name email").populate("items.product", "name price").sort({ createdAt: -1 }). res.json(orders).
- **updateOrderStatus:** `status` req.body. Order.findById(req.params.id). Not found to 404 "Order not found". order.status = status, order.save(). res.json(order).

---

## 14. Dashboard – Routes aur Controller (Jo Kiya Hai)

### dashboard.routes.js

- `router.use(protect)`.
- `GET /stats` → authorize("admin"), getDashboardStats.
- Base path app.js me: `/api/v1/dashboard`.

### dashboard.controller.js

- **getDashboardStats:** totalProducts = Product.countDocuments({ isActive: true }). totalOrders = Order.countDocuments(). revenueData = Order.aggregate([ { $match: { status: { $ne: "cancelled" } } }, { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } } ]). totalRevenue = revenueData[0]?.totalRevenue || 0. res.json({ success: true, data: { totalProducts, totalOrders, totalRevenue } }).

---

## 15. Environment Variables (Jo Code Mein Use Kiye Gaye Hain)

- **server.js:** `process.env.MONGO_URI`, `process.env.PORT`
- **config/db.js:** `process.env.MONGO_URI`
- **app.js:** `process.env.NODE_ENV`
- **auth.middleware.js:** `process.env.JWT_SECRET`
- **auth.controller.js:** `process.env.JWT_REFRESH_SECRET`, `process.env.JWT_SECRET`
- **generateToken.js:** `process.env.JWT_SECRET`, `process.env.JWT_REFRESH_SECRET`

---

## 16. Saare API Endpoints (Jo Humne Banaye Hain)

| Method | Full path | Middleware | Controller |
|--------|-----------|------------|------------|
| GET | / | — | app.js inline |
| POST | /api/v1/auth/register | — | register |
| POST | /api/v1/auth/login | — | login |
| POST | /api/v1/auth/refresh | — | refreshToken |
| GET | /api/v1/auth/me | protect | getMe |
| POST | /api/v1/categories | protect, authorize("admin") | createCategory |
| GET | /api/v1/categories | protect | getCategories |
| PUT | /api/v1/categories/:id | protect, authorize("admin") | updateCategory |
| DELETE | /api/v1/categories/:id | protect, authorize("admin") | deleteCategory |
| POST | /api/v1/products | protect, authorize("admin"), validations, validate | createProduct |
| GET | /api/v1/products | protect, validations, validate | getProducts |
| GET | /api/v1/products/:id | protect, param validation, validate | getProductById |
| PUT | /api/v1/products/:id | protect, authorize("admin"), validations, validate | updateProduct |
| DELETE | /api/v1/products/:id | protect, authorize("admin"), param validation, validate | deleteProduct |
| POST | /api/v1/orders | protect | createOrder |
| GET | /api/v1/orders/my | protect | getMyOrders |
| GET | /api/v1/orders | protect, authorize("admin") | getAllOrders |
| PATCH | /api/v1/orders/:id/status | protect, authorize("admin") | updateOrderStatus |
| GET | /api/v1/dashboard/stats | protect, authorize("admin") | getDashboardStats |

---

## 17. Response Formats (Jo Humne Use Kiye Hain)

- Health: `{ message: "SalesNest API running..." }`
- Auth success (register/login): `{ accessToken, refreshToken, user }` (user me password nahi)
- getMe: `{ id, role }`
- refresh: `{ accessToken }`
- Error handler: `{ success: false, message }` with statusCode
- Validate errors: `{ errors: errors.array() }`
- Category create: created category object (201)
- Category list: array of categories
- Category update/delete: updated category / `{ message: "Category deleted successfully" }`
- Product create: created product (201)
- Product list: `{ success: true, data, page, pageSize, total, totalPages }`
- Product get/update: single product object
- Product delete: `{ success: true, message: "Product deactivated successfully" }`
- Order create: created order (201)
- Order list (my/all): array of orders (populate ke sath)
- Order status update: updated order object
- Dashboard stats: `{ success: true, data: { totalProducts, totalOrders, totalRevenue } }`
- Auth errors: 400/401/403 me `{ message: "..." }`
- 404: `{ message: "..." }` (Category/Product/Order not found etc.)

---

## 18. Status Codes (Jo Humne Use Kiye Hain)

- 200: login, getMe, refresh, getCategories, getProducts, getProductById, updateCategory, updateProduct, getMyOrders, getAllOrders, updateOrderStatus, getDashboardStats
- 201: register, createCategory, createProduct, createOrder
- 400: validation errors (errors.array()), duplicate user/category, invalid credentials, invalid/insufficient stock, no items, invalid category ID
- 401: no token, token failed, no refresh token
- 403: Forbidden (role), invalid refresh token
- 404: category/product/order not found
- 500: error handler default, catch blocks (error.message)

---

Yeh document mein **sirf woh cheezein hain jo is project mein implement ki gayi hain.** Koi single feature, file, route, middleware, model field, validation, response, ya status code chhoota ho to upar list me add kar sakte ho.
