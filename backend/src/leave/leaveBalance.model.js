/**
 * @file leaveBalance.model.js
 * @description Mongoose model for employee leave balances per year and type.
 * Virtual 'remaining' = allocated - used.
 * Compound unique index: { employeeId, year, type }.
 * @depends mongoose, @attendance/shared/constants/leaveTypes
 */

'use strict';

const mongoose = require('mongoose');
const LEAVE_TYPES = require('@attendance/shared/constants/leaveTypes');

const leaveBalanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee ID is required'],
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
    },
    type: {
      type: String,
      enum: Object.values(LEAVE_TYPES),
      required: [true, 'Leave type is required'],
    },
    allocated: {
      type: Number,
      default: 0,
      min: 0,
    },
    used: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// --- Compound Unique Index ---
leaveBalanceSchema.index({ employeeId: 1, year: 1, type: 1 }, { unique: true });

// --- Virtual ---
leaveBalanceSchema.virtual('remaining').get(function () {
  return this.allocated - this.used;
});

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);
