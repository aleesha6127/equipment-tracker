const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const connectDB = require("./config/db");
const equipmentRoutes = require("./routes/equipmentRoutes");
const authRoutes = require("./routes/authRoutes");

const {
  verifyToken,
} = require("./middleware/authMiddleware");

// Check authentication configuration
if (
  !process.env.LOGIN_EMAIL ||
  !process.env.LOGIN_PASSWORD_HASH ||
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32
) {
  console.error("Missing or invalid login configuration");
  process.exit(1);
}

const app = express();
const server = http.createServer(app);

const clientOrigin =
  process.env.CLIENT_ORIGIN || "http://localhost:5173";

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: clientOrigin,
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
  transports: ["websocket"],
});

app.set("io", io);

// Middleware
app.use(cors({ origin: clientOrigin }));
app.use(express.json());

// Authenticate WebSocket connections
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    socket.user = verifyToken(token);

    next();

  } catch (error) {
    next(new Error("Unauthorized"));
  }
});

// WebSocket events
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Disconnect after token expiry
  const expiryTimer = setTimeout(() => {
    socket.disconnect(true);
  }, Math.max(0, socket.user.exp * 1000 - Date.now()));

  socket.on("disconnect", () => {
    clearTimeout(expiryTimer);

    console.log("Client disconnected:", socket.id);
  });
});

// Home route
app.get("/", (req, res) => {
  res.send("Equipment Tracker API is running");
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Equipment routes
app.use("/api/equipment", equipmentRoutes);

// Start server
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });