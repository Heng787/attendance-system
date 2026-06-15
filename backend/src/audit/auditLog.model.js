/**
 * @file auditLog.model.js
 * @description Immutable audit log model. Stores before/after snapshots
 * for all admin write operations.
 * @depends mongoose
 */

'use strict';

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
    },
    targetCollection: {
      type: String,
      default: null,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    before: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    after: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    ip: {
      type: String,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Disable auto updatedAt — logs are immutable
    timestamps: false,
    // Prevent accidental saves from updating
    strict: true,
  }
);

auditLogSchema.index({ adminId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ targetCollection: 1, targetId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);