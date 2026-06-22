/**
 * @file leave.service.js
 * @description Leave request lifecycle and balance management.
 * Handles submit, approve, reject, cancel, balance query.
 * @depends leaveRequest.model, leaveBalance.model, leavePolicy.model,
 *          audit.service, notification.service
 */

"use strict";

const LeaveRequest = require("./leaveRequest.model");
const LeaveBalance = require("./leaveBalance.model");
const LeavePolicy = require("./leavePolicy.model");
const { auditLog } = require("../audit/audit.service");
const notificationService = require("../notifications/notification.service");

const CURRENT_YEAR = () => new Date().getFullYear();

/**
 * Calculates leave days consumed based on session type.
 * @param {Date} start
 * @param {Date} end
 * @param {string} session
 * @param {{ startTime: string, endTime: string }|null} customHours
 * @returns {number}
 */
function calcTotalDays(start, end, session = "FULL_DAY", customHours = null) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const calendarDays =
    Math.round((new Date(end) - new Date(start)) / msPerDay) + 1;

  /**
   * Parses "HH:mm" into total minutes.
   * @param {string} t
   * @returns {number}
   */
  const toMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };

  /** Rounds a number to the nearest 0.5. */
  const roundHalf = (n) => Math.round(n * 2) / 2;

  switch (session) {
    case "MORNING":
    case "AFTERNOON":
      return 0.5;

    case "CUSTOM_HOURS": {
      if (!customHours?.startTime || !customHours?.endTime) return 1;
      const minutes =
        toMinutes(customHours.endTime) - toMinutes(customHours.startTime);
      if (minutes <= 0) return 0.5;
      const days = roundHalf(minutes / 60 / 8);
      return Math.min(Math.max(days, 0.5), 1);
    }

    case "CUSTOM_HOURS_PER_DAY": {
      if (!customHours?.startTime || !customHours?.endTime) return calendarDays;
      const minutes =
        toMinutes(customHours.endTime) - toMinutes(customHours.startTime);
      if (minutes <= 0) return calendarDays;
      const perDay = Math.min(Math.max(roundHalf(minutes / 60 / 8), 0.5), 1);
      return roundHalf(calendarDays * perDay);
    }

    case "FULL_DAYS":
    case "FULL_DAY":
    default:
      return calendarDays;
  }
}

/**
 * Employee submits a leave request.
 * Checks balance and date overlaps before creating.
 */
async function submitRequest(employeeId, data) {
  const {
    type,
    startDate,
    endDate,
    reason,
    documentUrl,
    session = "FULL_DAY",
    customHours,
  } = data;
  const totalDays = calcTotalDays(startDate, endDate, session, customHours);

  // Balance check
  const balance = await LeaveBalance.findOne({
    employeeId,
    year: CURRENT_YEAR(),
    type,
  });

  if (!balance || balance.remaining < totalDays) {
    const err = new Error(
      `Insufficient leave balance. Available: ${balance?.remaining ?? 0} days.`,
    );
    err.status = 409;
    throw err;
  }

  // Overlap check — no PENDING or APPROVED overlapping request
  const overlap = await LeaveRequest.findOne({
    employeeId,
    status: { $in: ["PENDING", "APPROVED"] },
    $or: [
      {
        startDate: { $lte: new Date(endDate) },
        endDate: { $gte: new Date(startDate) },
      },
    ],
  });

  if (overlap) {
    const err = new Error(
      "You already have a leave request covering these dates.",
    );
    err.status = 409;
    throw err;
  }

  const request = await LeaveRequest.create({
    employeeId,
    type,
    startDate,
    endDate,
    totalDays,
    reason,
    documentUrl,
    session,
    customHours: customHours ?? null,
    status: "PENDING",
  });

  return request;
}

/**
 * Returns all leave requests with optional filters.
 */
async function getRequests({ status, type, dept, page = 1, limit = 20 } = {}) {
  const query = {};
  if (status) query.status = status;
  if (type) query.type = type;

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const [requests, total] = await Promise.all([
    LeaveRequest.find(query)
      .populate("employeeId", "name email department")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean(),
    LeaveRequest.countDocuments(query),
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
 * Gets an employee's own leave requests.
 */
async function getMyRequests(employeeId, { page = 1, limit = 10 } = {}) {
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const query = { employeeId };

  const [requests, total] = await Promise.all([
    LeaveRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean(),
    LeaveRequest.countDocuments(query),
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
 * Approves a leave request and deducts from balance.
 */
async function approve(requestId, reviewedBy, reviewNote) {
  const request = await LeaveRequest.findById(requestId);
  if (!request) {
    const err = new Error("Leave request not found.");
    err.status = 404;
    throw err;
  }
  if (request.status !== "PENDING") {
    const err = new Error(
      `Cannot approve a request with status: ${request.status}.`,
    );
    err.status = 400;
    throw err;
  }

  request.status = "APPROVED";
  request.reviewedBy = reviewedBy;
  request.reviewNote = reviewNote || null;
  await request.save();

  // Deduct balance
  await LeaveBalance.updateOne(
    {
      employeeId: request.employeeId,
      year: CURRENT_YEAR(),
      type: request.type,
    },
    { $inc: { used: request.totalDays } },
  );

  await notificationService.notifyLeaveApproved(
    request.employeeId.toString(),
    request._id.toString(),
  );

  return request;
}

/**
 * Rejects a leave request.
 */
async function reject(requestId, reviewedBy, reviewNote) {
  const request = await LeaveRequest.findById(requestId);
  if (!request) {
    const err = new Error("Leave request not found.");
    err.status = 404;
    throw err;
  }
  if (request.status !== "PENDING") {
    const err = new Error(
      `Cannot reject a request with status: ${request.status}.`,
    );
    err.status = 400;
    throw err;
  }

  request.status = "REJECTED";
  request.reviewedBy = reviewedBy;
  request.reviewNote = reviewNote || null;
  await request.save();

  await notificationService.notifyLeaveRejected(
    request.employeeId.toString(),
    request._id.toString(),
    reviewNote,
  );

  return request;
}

/**
 * Cancels a PENDING leave request. If it was APPROVED, restores balance.
 */
async function cancelRequest(requestId, employeeId) {
  const request = await LeaveRequest.findOne({ _id: requestId, employeeId });
  if (!request) {
    const err = new Error("Leave request not found.");
    err.status = 404;
    throw err;
  }
  if (!["PENDING", "APPROVED"].includes(request.status)) {
    const err = new Error(
      `Cannot cancel a request with status: ${request.status}.`,
    );
    err.status = 400;
    throw err;
  }

  const wasApproved = request.status === "APPROVED";
  request.status = "CANCELLED";
  await request.save();

  if (wasApproved) {
    // Restore balance
    await LeaveBalance.updateOne(
      { employeeId, year: CURRENT_YEAR(), type: request.type },
      { $inc: { used: -request.totalDays } },
    );
  }

  return request;
}

/**
 * Returns balances for all employees (admin view).
 */
async function getBalances(year, employeeId) {
  const query = { year: year || CURRENT_YEAR() };
  if (employeeId) query.employeeId = employeeId;

  const balances = await LeaveBalance.find(query)
    .populate("employeeId", "name email department")
    .lean();

  // Compute virtual "remaining" manually since lean() doesn't run virtuals
  return balances.map((b) => ({ ...b, remaining: b.allocated - b.used }));
}

/**
 * Returns leave balances for one employee.
 */
async function getMyBalances(employeeId, year) {
  const balances = await LeaveBalance.find({
    employeeId,
    year: year || CURRENT_YEAR(),
  }).lean();

  return balances.map((b) => ({ ...b, remaining: b.allocated - b.used }));
}

module.exports = {
  submitRequest,
  getRequests,
  getMyRequests,
  approve,
  reject,
  cancelRequest,
  getBalances,
  getMyBalances,
};
