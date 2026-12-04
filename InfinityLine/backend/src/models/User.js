
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    role:{
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    welcomeEmailDevices: {
      type:[String],
      default:[],
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
