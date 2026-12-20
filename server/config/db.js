
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Check MongoDB connection string
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log("MongoDB Connected Successfully");

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

// Handle unexpected database errors
mongoose.connection.on("error", (error) => {
  console.error("MongoDB Runtime Error:", error.message);
});

module.exports = connectDB;
