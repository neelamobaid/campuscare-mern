require("dns").setServers(["8.8.8.8", "1.1.1.1"]);
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const run = async () => {
  const email = process.argv[2];
  await connectDB();
  const result = await User.updateOne({ email }, { role: "admin" });
  console.log(result.matchedCount ? `${email} is now an admin` : "User not found");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});