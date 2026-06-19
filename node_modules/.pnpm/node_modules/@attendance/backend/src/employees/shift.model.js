/**
 * @file shift.model.js
 * @description Mongoose model for work shifts.
 * Stores start/end as "HH:mm" strings (UTC-agnostic).
 * @depends mongoose
 */

"use strict";

const mongoose = require("mongoose");

const shiftSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Shift name is required"],
    trim: true,
  },
  startTime: {
    type: String,
    required: [true, "Start time is required"],
    match: [/^\d{2}:\d{2}$/, "Start time must be in HH:mm format"],
  },
  endTime: {
    type: String,
    required: [true, "End time is required"],
    match: [/^\d{2}:\d{2}$/, "End time must be in HH:mm format"],
  },
  gracePeriodMinutes: {
    type: Number,
    default: 15,
    min: 0,
  },
  earlyOutMinutes: {
    type: Number,
    default: 15,
    min: 0,
  },
  days: {
    type: [String],
    enum: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  },
});

module.exports = mongoose.model("Shift", shiftSchema);
