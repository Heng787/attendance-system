/**
 * @file audit.service.js
 * @description Silently creates AuditLog documents for all admin write operations.
 * Never throws to the caller — errors are swallowed after logging.
 * @depends ../audit/auditLog.model.js
 */

'use strict';

const AuditLog = require('./auditLog.model');

/**
 * Creates an audit log entry. Always resolves, never rejects.
 * @param {object} params
 * @param {string} params.adminId - ID of the admin performing the action
 * @param {string} params.action - Action label (e.g. "EMPLOYEE_UPDATED")
 * @param {string} [params.targetCollection] - Target collection name
 * @param {string} [params.targetId] - Target document ID
 * @param {object} [params.before] - Document snapshot before change
 * @param {object} [params.after] - Document snapshot after change
 * @param {string} [params.ip] - Request IP address
 */
async function auditLog({ adminId, action, targetCollection, targetId, before, after, ip }) {
  try {
    await AuditLog.create({
      adminId: adminId || null,
      action,
      targetCollection: targetCollection || null,
      targetId: targetId || null,
      before: before || null,
      after: after || null,
      ip: ip || null,
    });
  } catch (err) {
    // Audit failures must never surface to end users
    console.error('[AuditLog] Failed to write audit entry:', err.message);
  }
}

module.exports = { auditLog };