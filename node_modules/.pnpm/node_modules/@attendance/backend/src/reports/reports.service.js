/**
 * @file reports.service.js
 * @description Aggregation queries for punctuality, overtime, leave, and headcount reports.
 * Uses MongoDB aggregation pipeline for efficiency.
 * @depends attendanceLog.model, overtimeRequest.model, leaveRequest.model, employee.model
 */

'use strict';

const AttendanceLog = require('../attendance/attendanceLog.model');
const OvertimeRequest = require('../overtime/overtimeRequest.model');
const LeaveRequest = require('../leave/leaveRequest.model');
const Employee = require('../employees/employee.model');

/**
 * Punctuality report: attendance status breakdown per employee.
 * @param {{ from, to, dept }} params
 */
async function punctuality({ from, to, dept } = {}) {
  const matchStage = {};
  if (from || to) {
    matchStage.date = {};
    if (from) matchStage.date.$gte = new Date(from);
    if (to) matchStage.date.$lte = new Date(to);
  }

  // Filter by department (look up employee IDs in dept)
  if (dept) {
    const employees = await Employee.find({ department: dept }).select('_id').lean();
    matchStage.employeeId = { $in: employees.map((e) => e._id) };
  }

  const result = await AttendanceLog.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$employeeId',
        totalDays: { $sum: 1 },
        onTimeDays: { $sum: { $cond: [{ $eq: ['$status', 'ON_TIME'] }, 1, 0] } },
        lateDays: { $sum: { $cond: [{ $eq: ['$status', 'LATE'] }, 1, 0] } },
        earlyOutDays: { $sum: { $cond: [{ $eq: ['$status', 'EARLY_OUT'] }, 1, 0] } },
        absentDays: { $sum: { $cond: [{ $eq: ['$status', 'ABSENT'] }, 1, 0] } },
      },
    },
    {
      $lookup: {
        from: 'employees',
        localField: '_id',
        foreignField: '_id',
        as: 'employee',
      },
    },
    { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        employee: { name: 1, email: 1, department: 1 },
        totalDays: 1,
        onTimeDays: 1,
        lateDays: 1,
        earlyOutDays: 1,
        absentDays: 1,
        lateRate: {
          $cond: [
            { $gt: ['$totalDays', 0] },
            { $multiply: [{ $divide: ['$lateDays', '$totalDays'] }, 100] },
            0,
          ],
        },
      },
    },
    { $sort: { 'employee.name': 1 } },
  ]);

  return result;
}

/**
 * Overtime report: total approved OT per employee.
 * @param {{ from, to, dept }} params
 */
async function overtime({ from, to, dept } = {}) {
  const matchStage = { status: 'APPROVED' };
  if (from || to) {
    matchStage.createdAt = {};
    if (from) matchStage.createdAt.$gte = new Date(from);
    if (to) matchStage.createdAt.$lte = new Date(to);
  }

  if (dept) {
    const employees = await Employee.find({ department: dept }).select('_id').lean();
    matchStage.employeeId = { $in: employees.map((e) => e._id) };
  }

  const result = await OvertimeRequest.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$employeeId',
        totalOTMinutes: { $sum: '$overtimeMinutes' },
        requestCount: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'employees',
        localField: '_id',
        foreignField: '_id',
        as: 'employee',
      },
    },
    { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        employee: { name: 1, email: 1, department: 1 },
        totalOTMinutes: 1,
        totalOTHours: { $divide: ['$totalOTMinutes', 60] },
        requestCount: 1,
      },
    },
    { $sort: { totalOTMinutes: -1 } },
  ]);

  return result;
}

/**
 * Leave report: approved leave per employee grouped by type.
 * @param {{ from, to, type }} params
 */
async function leave({ from, to, type } = {}) {
  const matchStage = { status: 'APPROVED' };
  if (type) matchStage.type = type;
  if (from || to) {
    matchStage.startDate = {};
    if (from) matchStage.startDate.$gte = new Date(from);
    if (to) matchStage.startDate.$lte = new Date(to);
  }

  const result = await LeaveRequest.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: { employeeId: '$employeeId', type: '$type' },
        totalDays: { $sum: '$totalDays' },
        requestCount: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'employees',
        localField: '_id.employeeId',
        foreignField: '_id',
        as: 'employee',
      },
    },
    { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        employee: { name: 1, email: 1, department: 1 },
        type: '$_id.type',
        totalDays: 1,
        requestCount: 1,
      },
    },
    { $sort: { 'employee.name': 1, type: 1 } },
  ]);

  return result;
}

/**
 * Headcount report: total active employees, by department, and new this month.
 */
async function headcount() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalActive,
    byDepartment,
    newThisMonth,
  ] = await Promise.all([
    Employee.countDocuments({ isActive: true }),
    Employee.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: { path: '$department', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          department: { $ifNull: ['$department.name', 'Unassigned'] },
          count: 1,
        },
      },
    ]),
    Employee.countDocuments({ isActive: true, createdAt: { $gte: startOfMonth } }),
  ]);

  return { totalActive, byDepartment, newThisMonth };
}

module.exports = { punctuality, overtime, leave, headcount };
