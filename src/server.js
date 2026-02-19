import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB } from "./config/db.js";

// console.log("MONGO URI:", process.env.MONGO_URI);
if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is missing!");
  process.exit(1);
}


const PORT = process.env.PORT || 5000;

connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
