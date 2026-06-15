/**
 * @file auditMiddleware.js
 * @description Express middleware factory that fires an audit log entry
 * after the response is sent (uses res.on('finish')).
 * Does not block the response.
 * @depends ../audit/audit.service.js
 */

'use strict';

const auditService = require('../audit/audit.service');

/**
 * Middleware factory for automatic audit logging on write operations.
 * @param {string} action - Audit action label (e.g. "EMPLOYEE_UPDATED")
 * @returns {Function} Express middleware
 */
const logAudit = (action) => {
  return (req, res, next) => {
    res.on('finish', () => {
      // Only log successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        auditService.auditLog({
          adminId: req.user?.userId,
          action,
          targetCollection: req.baseUrl.replace('/api/', ''),
          targetId: req.params?.id,
          before: req._auditBefore || null,
          after: req._auditAfter || req.body,
          ip: req.ip || req.connection?.remoteAddress,
        });
      }
    });
    next();
  };
};

module.exports = { logAudit };
