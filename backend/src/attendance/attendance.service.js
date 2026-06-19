/**
 * @file attendance.service.js
 * @description Core attendance business logic.
 * Implements full check-in and check-out flows including geofence validation,
 * punctuality calculation, overtime detection, and notification stubs.
 * @depends attendanceLog.model, employee.model, geofenceZone.model,
 *          overtimeRequest.model, audit.service, notification.service,
 *          @attendance/shared/utils/dateTime, @attendance/shared/constants
 */

"use strict";

const AttendanceLog = require("./attendanceLog.model");
const Employee = require("../employees/employee.model");
const GeofenceZone = require("../geofence/geofenceZone.model");
const OvertimeRequest = require("../overtime/overtimeRequest.model");
const Department = require("../employees/department.model");
const { auditLog } = require("../audit/audit.service");
const notificationService = require("../notifications/notification.service");
const {
  haversineDistance,
  isLate,
  isEarlyOut,
  calcOT,
} = require("@attendance/shared/utils/dateTime");
const ATTENDANCE_STATUS = require("@attendance/shared/constants/attendanceStatus");

/**
 * Returns the start of day in UTC for a given date.
 * @param {Date} date
 * @returns {Date}
 */
function utcMidnight(date = new Date()) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Check-in flow.
 * @param {{ employeeId, lat, lng, method, qrToken? }} params
 */
async function checkIn({ employeeId, lat, lng, method, qrToken }) {
  // 1. Load employee with department, shifts and geofenceZones
  const employee = await Employee.findById(employeeId)
    .populate({ path: "department" })
    .populate("shifts")
    .populate("geofenceZones");

  if (!employee || !employee.isActive) {
    const err = new Error("Employee not found or inactive.");
    err.status = 404;
    throw err;
  }

  // 2. QR verification
  if (method === "QR") {
    if (!qrToken || employee.qrToken !== qrToken) {
      const err = new Error("Invalid QR token.");
      err.status = 400;
      throw err;
    }
  }
  // 5 minute grace period for QR token validity
  if (method == "QR" && employee.qrTokenGeneratedAt) {
    const now = new Date();
    const generatedAt = new Date(employee.qrTokenGeneratedAt);
    const diffMinutes = (now - generatedAt) / (1000 * 60);
    if (diffMinutes > 5) {
      const err = new Error("QR token expired. Please generate a new one.");
      err.status = 400;
      throw err;
    }
  }

  // 3. Prevent double check-in on same day
  const today = utcMidnight();
  const existingLog = await AttendanceLog.findOne({ employeeId, date: today });
  if (existingLog && existingLog.checkIn && existingLog.checkIn.time) {
    const err = new Error("Already checked in today.");
    err.status = 409;
    throw err;
  }

  // 4. Geofence validation
  let geofenceViolation = false;
  let zones = employee.geofenceZones || [];

  // Fallback to department zone if employee has no specific zones assigned
  if (zones.length === 0) {
    let deptZone = null;
    if (employee.department && employee.department.siteName) {
      deptZone = await GeofenceZone.findOne({
        siteName: employee.department.siteName,
        isActive: true,
      });
    }
    if (!deptZone) {
      deptZone = await GeofenceZone.findOne({ isActive: true });
    }
    if (deptZone) zones = [deptZone];
  }

  if (zones.length > 0) {
    let insideAny = false;
    for (const zone of zones) {
      const distance = haversineDistance(
        { lat, lng },
        { lat: zone.center.lat, lng: zone.center.lng },
      );
      if (distance <= zone.radiusMeters) {
        insideAny = true;
        break;
      }
    }
    if (!insideAny) {
      geofenceViolation = true;
    }
  }

  // 5. Punctuality and Schedule check
  const now = new Date();
  const currentDay = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
  }).format(now);
  let status = ATTENDANCE_STATUS.ON_TIME;

  if (employee.shifts && employee.shifts.length > 0) {
    // Determine status based on multiple shifts and days
    let onTimeForAny = false;
    let scheduledToday = false;

    for (const shift of employee.shifts) {
      // Check if this shift is active for the current day
      if (shift.days && shift.days.includes(currentDay)) {
        scheduledToday = true;
        if (!isLate(now, shift.startTime, shift.gracePeriodMinutes)) {
          onTimeForAny = true;
          break;
        }
      }
    }

    if (scheduledToday && !onTimeForAny) {
      status = ATTENDANCE_STATUS.LATE;
    } else if (!scheduledToday) {
      // Trying to check in on a day they aren't scheduled for ANY shift
      const err = new Error(`You are not scheduled to work on ${currentDay}.`);
      err.status = 403;
      throw err;
    }
  }

  // 6. Create or update AttendanceLog
  const log = await AttendanceLog.findOneAndUpdate(
    { employeeId, date: today },
    {
      $set: {
        checkIn: { time: now, lat, lng, method },
        status,
        geofenceViolation,
      },
    },
    { upsert: true, new: true },
  );

  // 7. Notifications
  if (geofenceViolation) {
    const dept = await Department.findById(employee.department?._id);
    const managerId = dept?.managerId;
    if (managerId) {
      await notificationService.notifyGeofenceViolation(
        employeeId,
        managerId.toString(),
        log._id.toString(),
      );
    }
  }
  if (status === ATTENDANCE_STATUS.LATE && employee.department) {
    const dept = await Department.findById(employee.department?._id);
    if (dept?.managerId) {
      await notificationService.notifyLateCheckin(
        dept.managerId.toString(),
        employeeId,
      );
    }
  }

  await auditLog({
    adminId: employeeId,
    action: "ATTENDANCE_CHECKIN",
    targetCollection: "attendancelogs",
    targetId: log._id,
    before: null,
    after: log.toObject(),
  });

  return log;
}

/**
 * Check-out flow.
 * @param {{ employeeId, lat, lng, method }} params
 */
async function checkOut({ employeeId, lat, lng, method }) {
  const today = utcMidnight();

  // 1. Find today's open log
  const log = await AttendanceLog.findOne({
    employeeId,
    date: today,
    "checkIn.time": { $exists: true, $ne: null },
    "checkOut.time": { $in: [null, undefined] },
  }).populate({
    path: "employeeId",
    populate: { path: "shifts" },
  });

  if (!log) {
    const err = new Error(
      "No open check-in found for today. Please check in first.",
    );
    err.status = 404;
    throw err;
  }

  const before = log.toObject();
  const now = new Date();

  // 2. Set checkOut
  log.checkOut = { time: now, lat, lng, method };

  // 3. Determine final status
  const employee = log.employeeId; // populated
  const shifts = employee?.shifts || [];

  if (shifts.length > 0) {
    // Pick the shift that started closest to the actual check-in time
    let bestShift = shifts[0];
    const checkInTime = new Date(log.checkIn.time);

    let minDiff = Number.MAX_SAFE_VALUE;

    for (const s of shifts) {
      const [hours, minutes] = s.startTime.split(":").map(Number);
      const shiftStart = new Date(checkInTime);
      shiftStart.setUTCHours(hours, minutes, 0, 0);

      const diff = Math.abs(checkInTime - shiftStart);
      if (diff < minDiff) {
        minDiff = diff;
        bestShift = s;
      }
    }

    if (isEarlyOut(now, bestShift.endTime, bestShift.earlyOutMinutes)) {
      log.status = ATTENDANCE_STATUS.EARLY_OUT;
    }

    // 4. Overtime detection
    const otMinutes = calcOT(now, bestShift.endTime);
    if (otMinutes > 0) {
      log.overtimeMinutes = otMinutes;

      const otRequest = await OvertimeRequest.create({
        attendanceLogId: log._id,
        employeeId: log.employeeId._id || log.employeeId,
        overtimeMinutes: otMinutes,
        status: "PENDING",
      });
      // Forgot to checkout but has OT, auto-approve and notify manager
      log.status = ATTENDANCE_STATUS.OVERTIME;
      log.overtimeRequestId = otRequest._id;

      // Notify manager
      const emp = await Employee.findById(
        log.employeeId._id || log.employeeId,
      ).populate("department");
      if (emp?.department) {
        const dept = await Department.findById(
          emp.department._id || emp.department,
        );
        if (dept?.managerId) {
          await notificationService.notifyOvertimePending(
            dept.managerId.toString(),
            otRequest._id.toString(),
          );
        }
      }
    }
  }

  await log.save();

  await auditLog({
    adminId: log.employeeId._id || log.employeeId,
    action: "ATTENDANCE_CHECKOUT",
    targetCollection: "attendancelogs",
    targetId: log._id,
    before,
    after: log.toObject(),
  });

  return log;
}

/**
 * Returns all employees currently checked in (no checkout) today.
 */
async function getLive() {
  const today = utcMidnight();
  const logs = await AttendanceLog.find({
    date: today,
    "checkIn.time": { $exists: true, $ne: null },
    $or: [{ "checkOut.time": { $exists: false } }, { "checkOut.time": null }],
  })
    .populate("employeeId", "name email department")
    .lean();

  return logs;
}

/**
 * Returns filtered, paginated attendance logs.
 */
async function getLogs({
  from,
  to,
  dept,
  status,
  employeeId,
  page = 1,
  limit = 20,
} = {}) {
  const query = {};

  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = new Date(from);
    if (to) query.date.$lte = new Date(to);
  }

  if (status) query.status = status;
  if (employeeId) query.employeeId = employeeId;

  // Filter by department requires join
  let employeeFilter = null;
  if (dept) {
    const employees = await Employee.find({ department: dept })
      .select("_id")
      .lean();
    const ids = employees.map((e) => e._id);
    query.employeeId = { $in: ids };
    employeeFilter = ids;
  }

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const [logs, total] = await Promise.all([
    AttendanceLog.find(query)
      .populate("employeeId", "name email department")
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean(),
    AttendanceLog.countDocuments(query),
  ]);

  return {
    data: logs,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      totalPages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
}

/**
 * Admin override: updates note and/or status on a log.
 */
async function override(logId, { note, status }, adminId, ip) {
  const log = await AttendanceLog.findById(logId);
  if (!log) {
    const err = new Error("Attendance log not found.");
    err.status = 404;
    throw err;
  }

  const before = log.toObject();
  if (note !== undefined) log.note = note;
  if (status) log.status = status;
  await log.save();

  await auditLog({
    adminId,
    action: "ATTENDANCE_OVERRIDDEN",
    targetCollection: "attendancelogs",
    targetId: logId,
    before,
    after: log.toObject(),
    ip,
  });

  return log;
}

module.exports = { checkIn, checkOut, getLive, getLogs, override };
