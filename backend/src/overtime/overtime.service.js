/**
 * @file overtime.service.js
 * @description Overtime request business logic.
 * Handles listing, approving, and rejecting overtime requests.
 * @depends overtimeRequest.model, notification.service, audit.service
 */

'use strict';

const OvertimeRequest = require('./overtimeRequest.model');
const Employee = require('../employees/employee.model');
const Department = require('../employees/department.model');
const { auditLog } = require('../audit/audit.service');
const notificationService = require('../notifications/notification.service');

/**
 * Returns filtered, paginated overtime requests.
 */
async function getAll({ status, from, to, dept, page = 1, limit = 20 } = {}) {
  const query = {};
  if (status) query.status = status;

  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) query.createdAt.$lte = new Date(to);
  }

  // Filter by department
  if (dept) {
    const employees = await Employee.find({ department: dept }).select('_id').lean();
    query.employeeId = { $in: employees.map((e) => e._id) };
  }

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const [requests, total] = await Promise.all([
    OvertimeRequest.find(query)
      .populate('employeeId', 'name email department')
      .populate('attendanceLogId', 'date checkOut overtimeMinutes')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean(),
    OvertimeRequest.countDocuments(query),
  ]);

  return {
    data: requests,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      totalPages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
}

/**
 * Approves an overtime request.
 */
async function approve(id, reviewedBy, ip) {
  const request = await OvertimeRequest.findById(id);
  if (!request) {
    const err = new Error('Overtime request not found.');
    err.status = 404;
    throw err;
  }
  if (request.status !== 'PENDING') {
    const err = new Error(`Cannot approve a request with status: ${request.status}.`);
    err.status = 400;
    throw err;
  }

  const before = request.toObject();
  request.status = 'APPROVED';
  request.reviewedBy = reviewedBy;
  await request.save();

  await auditLog({
    adminId: reviewedBy,
    action: 'OVERTIME_APPROVED',
    targetCollection: 'overtimerequests',
    targetId: id,
    before,
    after: request.toObject(),
    ip,
  });

  return request;
}

/**
 * Rejects an overtime request.
 */
async function reject(id, reviewedBy, ip) {
  const request = await OvertimeRequest.findById(id);
  if (!request) {
    const err = new Error('Overtime request not found.');
    err.status = 404;
    throw err;
  }
  if (request.status !== 'PENDING') {
    const err = new Error(`Cannot reject a request with status: ${request.status}.`);
    err.status = 400;
    throw err;
  }

  const before = request.toObject();
  request.status = 'REJECTED';
  request.reviewedBy = reviewedBy;
  await request.save();

  await auditLog({
    adminId: reviewedBy,
    action: 'OVERTIME_REJECTED',
    targetCollection: 'overtimerequests',
    targetId: id,
    before,
    after: request.toObject(),
    ip,
  });

  return request;
}

module.exports = { getAll, approve, reject };