const jwt = require("jsonwebtoken");

// Verify JWT token
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
  });
};

// Authentication middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check whether token exists
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. Please login.",
    });
  }

  try {
    const token = authHeader.split(" ")[1];

    // Verify and decode the token
    req.user = verifyToken(token);

    // Allow access to the requested route
    next();

  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

module.exports = { authMiddleware, verifyToken };