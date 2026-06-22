/**
 * @file leaveRequest.model.js
 * @description Mongoose model for employee leave requests.
 * Tracks status lifecycle: PENDING → APPROVED/REJECTED/CANCELLED.
 * @depends mongoose, @attendance/shared/constants/leaveTypes
 */

"use strict";

const mongoose = require("mongoose");
const LEAVE_TYPES = require("@attendance/shared/constants/leaveTypes");

const leaveRequestSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: [true, "Employee ID is required"],
    },
    type: {
      type: String,
      enum: Object.values(LEAVE_TYPES),
      required: [true, "Leave type is required"],
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    totalDays: {
      type: Number,
      required: [true, "Total days is required"],
      min: [0.5, "Must be at least half a day"],
    },
    reason: {
      type: String,
      trim: true,
      default: null,
    },
    documentUrl: {
      type: String,
      default: null,
    },
    session: {
      type: String,
      enum: [
        "FULL_DAY",
        "MORNING",
        "AFTERNOON",
        "CUSTOM_HOURS",
        "FULL_DAYS",
        "CUSTOM_HOURS_PER_DAY",
      ],
      default: "FULL_DAY",
    },
    customHours: {
      startTime: { type: String, default: null }, // "HH:mm"
      endTime: { type: String, default: null }, // "HH:mm"
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "PENDING",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
    reviewNote: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

leaveRequestSchema.index({ employeeId: 1, status: 1 });
leaveRequestSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model("LeaveRequest", leaveRequestSchema);
