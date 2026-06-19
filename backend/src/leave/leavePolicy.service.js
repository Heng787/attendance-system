/**
 * @file leavePolicy.service.js
 * @description Leave policy management and balance upsert logic.
 * On policy create/update: upserts LeaveBalance for all active employees.
 * @depends leavePolicy.model, leaveBalance.model, employee.model, audit.service
 */

'use strict';

const LeavePolicy = require('./leavePolicy.model');
const LeaveBalance = require('./leaveBalance.model');
const Employee = require('../employees/employee.model');
const { auditLog } = require('../audit/audit.service');

/**
 * Returns all leave policies.
 */
async function getAll() {
  return LeavePolicy.find().lean();
}

/**
 * Creates or updates a leave policy by type.
 * After save, upserts LeaveBalance records for all active employees.
 * @param {string} type - LEAVE_TYPES value
 * @param {object} data - Policy fields
 * @param {string} adminId
 * @param {string} ip
 */
async function upsert(type, data, adminId, ip) {
  const existing = await LeavePolicy.findOne({ type });
  const before = existing ? existing.toObject() : null;

  const policy = await LeavePolicy.findOneAndUpdate(
    { type },
    { $set: { ...data, type } },
    { upsert: true, new: true, runValidators: true }
  );

  // Upsert balances for all active employees for the current year
  const year = new Date().getFullYear();
  await upsertBalancesForAllEmployees(type, year, policy.daysPerYear);

  await auditLog({
    adminId,
    action: before ? 'LEAVE_POLICY_UPDATED' : 'LEAVE_POLICY_CREATED',
    targetCollection: 'leavepolicies',
    targetId: policy._id,
    before,
    after: policy.toObject(),
    ip,
  });

  return policy;
}

/**
 * Upserts LeaveBalance for all active employees for a given type and year.
 * Uses $setOnInsert so existing used counts are not reset.
 * @param {string} type
 * @param {number} year
 * @param {number} allocated
 */
async function upsertBalancesForAllEmployees(type, year, allocated) {
  const employees = await Employee.find({ isActive: true }).select('_id').lean();

  const ops = employees.map((emp) => ({
    updateOne: {
      filter: { employeeId: emp._id, year, type },
      update: {
        $set: { allocated },
        $setOnInsert: { used: 0 },
      },
      upsert: true,
    },
  }));

  if (ops.length > 0) {
    await LeaveBalance.bulkWrite(ops);
  }
}

/**
 * Bulk allocates leaves by updating policies and upserting balances for all active employees.
 * @param {object} allocations - Keys: LEAVE_TYPES, Values: days count
 * @param {string} adminId
 * @param {string} ip
 */
async function allocateBulkGlobally(allocations, adminId, ip) {
  const result = [];
  for (const [type, days] of Object.entries(allocations)) {
    if (days === null || days === undefined) continue;
    const policy = await upsert(type, { daysPerYear: days }, adminId, ip);
    result.push(policy);
  }
  return result;
}

module.exports = { getAll, upsert, upsertBalancesForAllEmployees, allocateBulkGlobally };
