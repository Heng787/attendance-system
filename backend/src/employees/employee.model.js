/**
 * @file employee.model.js
 * @description Mongoose model for system users / employees.
 * Includes virtual fullName, instance method comparePassword,
 * and indexes on email, qrToken, isActive.
 * @depends mongoose, bcrypt, @attendance/shared/constants/roles
 */

"use strict";

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const ROLES = require("@attendance/shared/constants/roles");

// Register related models for populate()
require("./department.model");
require("./shift.model");

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
    },
    phone: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.EMPLOYEE,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },
    shifts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Shift",
      },
    ],
    geofenceZones: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "GeofenceZone",
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    qrToken: {
      type: String,
      unique: true,
      sparse: true, // allows multiple null values
      default: null,
    },
    fcmToken: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// --- Indexes ---
// email and qrToken have unique:true in the schema definition which creates the index automatically
employeeSchema.index({ isActive: 1 });

// --- Virtuals ---
employeeSchema.virtual("fullName").get(function () {
  return this.name;
});

// --- Instance Methods ---
/**
 * Compares a plaintext password against the stored hash.
 * @param {string} plainPassword
 * @returns {Promise<boolean>}
 */
employeeSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

module.exports = mongoose.model("Employee", employeeSchema);
