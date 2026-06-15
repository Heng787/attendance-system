/**
 * @file overtimeRequest.model.js
 * @description Mongoose model for overtime approval requests.
 * Auto-created when checkOut time exceeds shift end time.
 * @depends mongoose
 */

'use strict';

const mongoose = require('mongoose');

const overtimeRequestSchema = new mongoose.Schema(
  {
    attendanceLogId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AttendanceLog',
      required: [true, 'Attendance log ID is required'],
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee ID is required'],
    },
    overtimeMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
  },
  { timestamps: true }
);

overtimeRequestSchema.index({ employeeId: 1, status: 1 });
overtimeRequestSchema.index({ status: 1 });

module.exports = mongoose.model('OvertimeRequest', overtimeRequestSchema);
