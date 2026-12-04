
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import authMiddleware from "../middleware/authMiddleware.js";
import User from "../models/User.js";
import { createHmac, createHash, randomBytes, randomInt } from "node:crypto";
import PasswordReset from "../models/PasswordReset.js";
import { sendEmail } from "../../utils/sendEmail.js";

const router = express.Router();

const hashOTP = (otp) => {
  return createHmac("sha256", process.env.JWT_SECRET)
    .update(otp)
    .digest("hex");
};

const hashResetToken = (token) => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};

const generateOTP = () => {
  return randomInt(100000, 1000000).toString();
};


// Generate JWT token after successful authentication
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from the .env file");
  }

  return jwt.sign(
    { userId: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Public user data — never send the password hash
const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  mobile: user.mobile,
  role: user.role || "customer",
});

// welcome message //
const escapeHTML = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const sendWelcomeEmail = async (user) => {
  const name = escapeHTML(user.name || "Customer");

  await sendEmail({
    to: user.email,
    subject: "🎉Welcome to Infinity Line!",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 25px; color: #333;">
        <h2 style="color: #111;">Welcome to Infinity Line, ${name}!</h2>

        <p>
          We're happy to have you with us.
          Your account login was successful.
        </p>

        <p>
          Thank you for choosing Infinity Line.
          We look forward to serving you!
        </p>

        <p style="margin-top: 25px;">
          Best Regards,<br/>
          <strong>Team Infinity Line</strong>
        </p>
      </div>
    `,
  });
};
// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { fullName, name, email, mobile, password } = req.body;

    const cleanName = String(fullName || name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanMobile = String(mobile || "").replace(/\D/g, "");
    const cleanPassword = String(password || "");

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit Indian mobile number.",
      });
    }

    if (
      cleanPassword.length < 8 ||
      !/[A-Za-z]/.test(cleanPassword) ||
      !/\d/.test(cleanPassword)
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and contain a letter and a number.",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: cleanEmail }, { mobile: cleanMobile }],
    });

    if (existingUser) {
      const message =
        existingUser.email === cleanEmail
          ? "An account with this email already exists. Please sign in."
          : "An account with this mobile number already exists.";

      return res.status(409).json({
        success: false,
        message,
      });
    }

    const passwordHash = await bcrypt.hash(cleanPassword, 12);

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      passwordHash,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email or mobile number already exists.",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create account right now.",
    });
  }
});

// POST /api/auth/login


router.post("/login", async (req, res) => {
  try {
    const { identifier, password, deviceId } = req.body;

    const loginValue = String(identifier || "").trim();
    const loginPassword = String(password || "");
    const currentDeviceId = String(deviceId || "").trim();

    if (!loginValue || !loginPassword) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email or mobile number and password.",
      });
    }

    const isEmail = loginValue.includes("@");

    const user = await User.findOne(
      isEmail
        ? { email: loginValue.toLowerCase() }
        : { mobile: loginValue.replace(/\D/g, "") }
    ).select("+passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      loginPassword,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user);

    // Send welcome email only once per browser/device
    // UUID is generated by the frontend.
    const validDeviceId =
      /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
        .test(currentDeviceId);

    if (validDeviceId) {
      // Atomic operation prevents duplicate welcome emails
      // if multiple login requests arrive simultaneously.
      const updatedUser = await User.findOneAndUpdate(
        {
          _id: user._id,
          welcomeEmailDevices: { $ne: currentDeviceId },
        },
        {
          $addToSet: {
            welcomeEmailDevices: currentDeviceId,
          },
        },
        {
          new: true,
        }
      );

      if (updatedUser) {
        void sendWelcomeEmail(updatedUser).catch(async (error) => {
          console.error("Welcome email failed:", error.message);

          // Allow another login attempt to retry the email.
          try {
            await User.updateOne(
              { _id: user._id },
              {
                $pull: {
                  welcomeEmailDevices: currentDeviceId,
                },
              }
            );
          } catch (rollbackError) {
            console.error(
              "Welcome email rollback failed:",
              rollbackError.message
            );
          }
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: publicUser(user),
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to sign in right now.",
    });
  }
});

// GET /api/auth/me
// Protected route - Get currently logged-in user
router.get("/me", authMiddleware, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "User authenticated successfully.",
    user: publicUser(req.user),
  });
});



// POST /api/auth/forgot-password

router.post("/forgot-password", async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const user = await User.findOne({ email });

    // Same response whether the account exists or not
    const genericResponse = {
      success: true,
      message:
        "If an account exists with this email, an OTP will be sent.",
    };

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    const existingReset = await PasswordReset.findOne({ email });

    // 60-second resend cooldown
    if (
      existingReset &&
      Date.now() - new Date(existingReset.updatedAt).getTime() < 60000
    ) {
      return res.status(200).json(genericResponse);
    }

    const otp = generateOTP();

    await PasswordReset.findOneAndUpdate(
      { email },
      {
        email,
        otpHash: hashOTP(otp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        attempts: 0,
        verified: false,
        resetTokenHash: null,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    try {
      await sendEmail({
        to: email,
        subject: "Infinity Line - Password Reset OTP",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px;">
            <h2 style="color: #111;">Infinity Line</h2>
            <h3>Password Reset Request</h3>
            <p>We received a request to reset your password.</p>
            <div style="background: #f4f4f4; padding: 20px; text-align: center;">
              <h1 style="letter-spacing: 8px;">${otp}</h1>
            </div>
            <p>This OTP expires in 5 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>Regards,<br/>Infinity Line Team</p>
          </div>
        `,
      });
    } catch (emailError) {
      await PasswordReset.deleteOne({ email });

      throw emailError;
    }

    return res.status(200).json(genericResponse);

  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now.",
    });
  }
});



router.post("/verify-otp", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const otp = String(req.body.otp || "").trim();

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or OTP format.",
      });
    }

    const record = await PasswordReset.findOne({ email });

    if (!record || record.expiresAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or expired.",
      });
    }

    if (record.verified) {
      return res.status(400).json({
        success: false,
        message: "OTP has already been used.",
      });
    }

    if (record.attempts >= 5) {
      await PasswordReset.deleteOne({ _id: record._id });

      return res.status(429).json({
        success: false,
        message: "Too many attempts. Request a new OTP.",
      });
    }

    await PasswordReset.updateOne(
      { _id: record._id },
      { $inc: { attempts: 1 } }
    );

    if (hashOTP(otp) !== record.otpHash) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP.",
      });
    }

    const resetToken = randomBytes(32).toString("hex");

    await PasswordReset.updateOne(
      {
        _id: record._id,
        verified: false,
        attempts: { $lte: 5 },
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          verified: true,
          resetTokenHash: hashResetToken(resetToken),
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      }
    );

    const updatedRecord = await PasswordReset.findById(record._id);

    if (!updatedRecord?.verified ||
        updatedRecord.resetTokenHash !== hashResetToken(resetToken)) {
      return res.status(400).json({
        success: false,
        message: "OTP verification failed. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
      resetToken,
    });

  } catch (error) {
    console.error("OTP verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP.",
    });
  }
});


router.post("/reset-password", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const resetToken = String(req.body.resetToken || "");
    const newPassword = String(req.body.newPassword || "");

    // Validate reset request
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
      !/^[a-f0-9]{64}$/i.test(resetToken)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid reset request.",
      });
    }

    // Validate new password
    if (
      newPassword.length < 8 ||
      !/[A-Za-z]/.test(newPassword) ||
      !/\d/.test(newPassword)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters, a letter and a number.",
      });
    }

    // STEP 1: Check OTP verification and reset token
    const record = await PasswordReset.findOne({
      email,
      verified: true,
      resetTokenHash: hashResetToken(resetToken),
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset session.",
      });
    }

    // STEP 2: Find user and retrieve existing password hash
    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    // STEP 3: Check whether entered password is the OLD password
    const isOldPassword = await bcrypt.compare(
      newPassword,
      user.passwordHash
    );

    if (isOldPassword) {
      return res.status(400).json({
        success: false,
        message:
          "You entered your old password. Please enter a new password.",
        code: "OLD_PASSWORD",
      });
    }

    // STEP 4: Consume reset token exactly once
    const consumedRecord = await PasswordReset.findOneAndDelete({
      _id: record._id,
      email,
      verified: true,
      resetTokenHash: hashResetToken(resetToken),
      expiresAt: { $gt: new Date() },
    });

    if (!consumedRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset session.",
      });
    }

    // STEP 5: Hash and save new password
    user.passwordHash = await bcrypt.hash(newPassword, 12);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please sign in.",
    });

  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
});



export default router;
