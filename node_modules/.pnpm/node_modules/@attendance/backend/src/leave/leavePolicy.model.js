/**
 * @file leavePolicy.model.js
 * @description Mongoose model for leave policies (one per type).
 * @depends mongoose, @attendance/shared/constants/leaveTypes
 */

'use strict';

const mongoose = require('mongoose');
const LEAVE_TYPES = require('@attendance/shared/constants/leaveTypes');

const leavePolicySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: Object.values(LEAVE_TYPES),
    required: [true, 'Leave type is required'],
    unique: true,
  },
  label: {
    type: String,
    trim: true,
    default: null,
  },
  daysPerYear: {
    type: Number,
    default: 0,
  },
  daysPerMonth: {
    type: Number,
    default: null,
  },
  requiresDocument: {
    type: Boolean,
    default: false,
  },
  isPaid: {
    type: Boolean,
    default: true,
  },
  carryOverCap: {
    type: Number,
    default: 0,
    min: 0,
  },
  accrualType: {
    type: String,
    enum: ['UPFRONT', 'MONTHLY'],
    default: 'UPFRONT',
  },
});

module.exports = mongoose.model('LeavePolicy', leavePolicySchema);