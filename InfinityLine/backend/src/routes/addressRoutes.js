
import express from "express";
import mongoose from "mongoose";
import authMiddleware from "../middleware/authMiddleware.js";
import Address from "../models/address.js";

const router = express.Router();

// All address routes require login
router.use(authMiddleware);

// GET /api/addresses
// Get addresses of logged-in user
router.get("/", async (req, res) => {
  try {
    const addresses = await Address.find({
      user: req.user._id,
    }).sort({ isDefault: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch addresses.",
    });
  }
});

// POST /api/addresses
// Add a new address
router.post("/", async (req, res) => {
  try {
    const {
      fullName,
      mobile,
      house,
      area,
      city,
      state,
      pincode,
      label,
      isDefault,
    } = req.body;

    const requiredFields = [
      fullName,
      mobile,
      house,
      area,
      city,
      state,
      pincode,
    ];

    if (requiredFields.some((field) => !String(field || "").trim())) {
      return res.status(400).json({
        success: false,
        message: "Please fill all address details.",
      });
    }

    const cleanMobile = String(mobile).replace(/\D/g, "");
    const cleanPincode = String(pincode).trim();

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    if (!/^\d{6}$/.test(cleanPincode)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit pincode.",
      });
    }

    const existingCount = await Address.countDocuments({
      user: req.user._id,
    });

    const shouldBeDefault = Boolean(isDefault) || existingCount === 0;

    if (shouldBeDefault) {
      await Address.updateMany(
        { user: req.user._id },
        { $set: { isDefault: false } }
      );
    }

    const address = await Address.create({
      user: req.user._id,
      fullName: String(fullName).trim(),
      mobile: cleanMobile,
      house: String(house).trim(),
      area: String(area).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pincode: cleanPincode,
      label: ["Home", "Office", "Other"].includes(label)
        ? label
        : "Home",
      isDefault: shouldBeDefault,
    });

    return res.status(201).json({
      success: true,
      message: "Address saved successfully.",
      address,
    });
  } catch (error) {
    console.error("Add address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save address.",
    });
  }
});

// PATCH /api/addresses/:id
// Update an existing address
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID.",
      });
    }

    const address = await Address.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    const allowedFields = [
      "fullName",
      "mobile",
      "house",
      "area",
      "city",
      "state",
      "pincode",
      "label",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        address[field] = req.body[field];
      }
    });

    if (req.body.mobile !== undefined) {
      address.mobile = String(req.body.mobile).replace(/\D/g, "");

      if (!/^[6-9]\d{9}$/.test(address.mobile)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid 10-digit mobile number.",
        });
      }
    }

    if (req.body.pincode !== undefined) {
      address.pincode = String(req.body.pincode).trim();

      if (!/^\d{6}$/.test(address.pincode)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid 6-digit pincode.",
        });
      }
    }

    if (req.body.label !== undefined) {
      if (!["Home", "Office", "Other"].includes(req.body.label)) {
        return res.status(400).json({
          success: false,
          message: "Invalid address label.",
        });
      }
    }

    if (req.body.isDefault === true) {
      await Address.updateMany(
        { user: req.user._id },
        { $set: { isDefault: false } }
      );

      address.isDefault = true;
    }

    await address.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      address,
    });
  } catch (error) {
    console.error("Update address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update address.",
    });
  }
});

// DELETE /api/addresses/:id
// Delete an address
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID.",
      });
    }

    const address = await Address.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    // If the default address was deleted, choose another one
    if (address.isDefault) {
      const nextAddress = await Address.findOne({
        user: req.user._id,
      }).sort({ createdAt: -1 });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    console.error("Delete address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete address.",
    });
  }
});

export default router;
