require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");
const { initializeSocket } = require("./config/socket");

const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");

const {
  generalLimiter,
  authLimiter,
} = require("./middleware/securityMiddleware");

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

const connectDB = require("./config/db");

const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const authRoutes = require("./routes/authRoutes");
const sellerRoutes = require("./routes/sellerRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const orderManagementRoutes = require("./routes/orderManagementRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();


app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(helmet());

// Middleware
app.use(express.json());

app.use(mongoSanitize());

app.use(morgan("dev"));

app.disable("x-powered-by");



app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);


app.use(generalLimiter);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ShopSphere API is running"
  });
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ShopSphere API is running successfully!"
  });
});

// Existing APIs
app.use("/api/products", productRoutes);

app.use("/api/categories", categoryRoutes);

// New authentication APIs
app.use("/api/auth", authRoutes);

//seller Routes
app.use("/api/seller", sellerRoutes);

//seller inventory
app.use("/api/inventory", inventoryRoutes);

//cart
app.use("/api/cart", cartRoutes);

//razor_pay
app.use("/api/orders", orderRoutes);

//Order Management
app.use("/api/order-management", orderManagementRoutes);

//Admin Routes 
app.use("/api/admin", adminRoutes);

//notification routes
app.use("/api/notifications", notificationRoutes);

app.use(notFound);
app.use(errorHandler);

// Start backend
const startServer = async () => {
  try {
    await connectDB();

    const httpServer = http.createServer(app);

    // Initialize Socket.IO
    initializeSocket(httpServer);

    const PORT = process.env.PORT || 5000;

    httpServer.listen(PORT, () => {
      console.log(
        `ShopSphere server running on port ${PORT}`
      );
      console.log("Socket.IO initialized successfully");
    });

  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;