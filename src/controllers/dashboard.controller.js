import Product from "../models/Product.js";
import Order from "../models/Order.js";

export const getDashboardStats = async (req, res) => {
  const totalProducts = await Product.countDocuments({ isActive: true });
  const totalOrders = await Order.countDocuments();

  const revenueData = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
  ]);

  const totalRevenue = revenueData[0]?.totalRevenue || 0;

  res.json({
    success: true,
    data: {
      totalProducts,
      totalOrders,
      totalRevenue
    }
  });
};
