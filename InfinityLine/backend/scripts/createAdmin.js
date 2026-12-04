
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

import connectDB from "../src/config/db.js";
import User from "../src/models/User.js";

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

const createAdmin = async () => {
  try {
    console.log("\n===== INFINITY LINE ADMIN SETUP =====\n");

    const name = (
      await rl.question("Enter admin name: ")
    ).trim();

    const email = (
      await rl.question("Enter admin email: ")
    ).trim().toLowerCase();

    const mobile = (
      await rl.question("Enter admin mobile number: ")
    ).replace(/\D/g, "");

    const password = await rl.question(
      "Create separate admin password: "
    );

    if (name.length < 2 || name.length > 100) {
      throw new Error("Name must be between 2 and 100 characters.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      throw new Error("Invalid email address.");
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      throw new Error("Enter a valid 10-digit Indian mobile number.");
    }

    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      throw new Error(
        "Password must contain at least 8 characters, a letter and a number."
      );
    }

    console.log("\nConnecting to MongoDB Atlas...");

    await connectDB();

    const existingUser = await User.findOne({
      $or: [{ email }, { mobile }],
    });

    if (existingUser) {
      throw new Error(
        "This email or mobile number is already registered. No account was changed."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email,
      mobile,
      passwordHash,
      role: "admin",
    });

    console.log("\nAdmin account created successfully!");
    console.log("Name:", admin.name);
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);

  } catch (error) {
    console.error("\nAdmin setup failed:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect().catch(() => {});
  }
};

createAdmin();
