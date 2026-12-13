
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let io;

const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authenticate every socket connection.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const user = await User.findById(decoded.id).select(
        "_id name email role isActive"
      );

      if (!user || user.isActive === false) {
        return next(new Error("Invalid or inactive account"));
      }

      socket.user = {
        id: user._id.toString(),
        name: user.name,
        role: user.role,
      };

      next();

    } catch (error) {
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.id;

    // Every user joins their private room.
    socket.join(`user:${userId}`);

    console.log(
      `Socket connected: ${socket.user.name} (${userId})`
    );

    socket.on("disconnect", (reason) => {
      console.log(
        `Socket disconnected: ${userId} - ${reason}`
      );
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized.");
  }

  return io;
};

module.exports = {
  initializeSocket,
  getIO,
};
