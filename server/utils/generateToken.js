
const jwt = require("jsonwebtoken");
const cookieOptions = require("./cookieOptions");

const generateToken = (res, user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    {
      id: user._id.toString(),
      tokenVersion: user.tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );

  res.cookie("token", token, cookieOptions);

  return token;
};

module.exports = generateToken;
