/**
 * @file rbac.js
 * @description Role-Based Access Control middleware.
 * Exports requireRole(...roles) factory — returns 403 if req.user.role
 * is not in the provided roles array.
 * @depends @attendance/shared/constants/roles.js
 */

'use strict';

const ROLES = require('@attendance/shared/constants/roles');

/**
 * Middleware factory for role-based authorization.
 * @param {...string} roles - Allowed role values (use ROLES constants)
 * @returns {Function} Express middleware
 */
const requireRole = (...roles) => {
  // Validate that provided roles are known constants
  const allowedRoles = Object.values(ROLES);
  roles.forEach((r) => {
    if (!allowedRoles.includes(r)) {
      console.warn(`[RBAC] Unknown role specified: "${r}"`);
    }
  });

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${roles.join(', ')}.`,
      });
    }

    next();
  };
};

module.exports = { requireRole };