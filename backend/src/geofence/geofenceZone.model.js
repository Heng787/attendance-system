/**
 * @file geofenceZone.model.js
 * @description Mongoose model for geographic zones used in check-in validation.
 * @depends mongoose
 */

"use strict";

const mongoose = require("mongoose");

const geofenceZoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Zone name is required"],
    trim: true,
  },
  siteName: {
    type: String,
    trim: true,
    default: null,
  },
  center: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  radiusMeters: {
    type: Number,
    default: 100,
    min: [1, "Radius must be at least 1 meter"],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  qrToken: {
    type: String,
    unique: true,
    sparse: true, // allows multiple null values for zones created before this field
    default: null,
  },
});

geofenceZoneSchema.index({ siteName: 1 });
geofenceZoneSchema.index({ isActive: 1 });

module.exports = mongoose.model("GeofenceZone", geofenceZoneSchema);
