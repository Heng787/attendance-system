/**
 * @file attendanceLog.model.js
 * @description Mongoose model for daily attendance records.
 * Compound unique index on { employeeId, date } prevents duplicate day entries.
 * @depends mongoose, @attendance/shared/constants/attendanceStatus
 */

'use strict';

const mongoose = require('mongoose');
const ATTENDANCE_STATUS = require('@attendance/shared/constants/attendanceStatus');

const checkPointSchema = new mongoose.Schema(
  {
    time: { type: Date, default: null },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    method: { type: String, enum: ['QR', 'TAP'], default: null },
  },
  { _id: false }
);

const attendanceLogSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: [true, 'Employee ID is required'],
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    // Stored as UTC midnight: new Date(YYYY-MM-DD)
  },
  checkIn: {
    type: checkPointSchema,
    default: null,
  },
  checkOut: {
    type: checkPointSchema,
    default: null,
  },
  status: {
    type: String,
    enum: Object.values(ATTENDANCE_STATUS),
    default: null,
  },
  geofenceViolation: {
    type: Boolean,
    default: false,
  },
  overtimeMinutes: {
    type: Number,
    default: 0,
  },
  note: {
    type: String,
    default: null,
  },
});

// --- Indexes ---
attendanceLogSchema.index({ employeeId: 1, date: 1 }, { unique: true });
attendanceLogSchema.index({ date: 1 });
attendanceLogSchema.index({ status: 1 });

module.exports = mongoose.model('AttendanceLog', attendanceLogSchema);
