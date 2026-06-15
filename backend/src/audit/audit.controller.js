/**
 * @file audit.controller.js
 * @description Thin controller for audit log routes.
 * Supports filtering by adminId, action, from, to with pagination.
 * @depends ../audit/auditLog.model.js
 */

'use strict';

const AuditLog = require('./auditLog.model');

/**
 * GET /api/audit?adminId=&action=&from=&to=&page=&limit=
 */
async function getAll(req, res, next) {
  try {
    const { adminId, action, from, to, page = 1, limit = 20 } = req.query;
    const query = {};

    if (adminId) query.adminId = adminId;
    if (action) query.action = { $regex: action, $options: 'i' };
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('adminId', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10))
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        totalPages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll };
