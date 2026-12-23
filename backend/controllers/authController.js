const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Validate input
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message: "Enter a valid email and password",
      });
    }

    // Check password
    const validPassword = await bcrypt.compare(
      password,
      process.env.LOGIN_PASSWORD_HASH
    );

    // Validate credentials
    if (
      email.trim().toLowerCase() !==
        process.env.LOGIN_EMAIL.toLowerCase() ||
      !validPassword
    ) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { email: process.env.LOGIN_EMAIL },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "8h",
      }
    );

    // Return successful response
    res.status(200).json({
      message: "Login successful",
      token,
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Login failed",
    });
  }
};

module.exports = { login };