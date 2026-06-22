/**
 * @file attendance.controller.js
 * @description Thin controller for attendance routes.
 * Validates with Zod → calls attendance.service → returns standardized response.
 * @depends ../attendance/attendance.service.js, zod
 */

"use strict";

const { z } = require("zod");
const attendanceService = require("./attendance.service");
const ATTENDANCE_STATUS = require("@attendance/shared/constants/attendanceStatus");
const ROLES = require("@attendance/shared/constants/roles");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const checkInSchema = z.object({
  lat: z.number({ required_error: "Latitude is required" }).min(-90).max(90),
  lng: z.number({ required_error: "Longitude is required" }).min(-180).max(180),
  method: z.enum(["QR", "TAP"]),
  qrToken: z.string().optional(),
});

const checkOutSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  method: z.enum(["QR", "TAP"]),
});

const overrideSchema = z.object({
  note: z.string().optional(),
  status: z.enum(Object.values(ATTENDANCE_STATUS)).optional(),
});

/**
 * POST /api/attendance/checkin
 */
async function checkIn(req, res, next) {
  try {
    const data = checkInSchema.parse(req.body);
    const log = await attendanceService.checkIn({
      employeeId: req.user.userId,
      ...data,
    });
    return res.status(201).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/attendance/checkout
 */
async function checkOut(req, res, next) {
  try {
    const data = checkOutSchema.parse(req.body);
    const log = await attendanceService.checkOut({
      employeeId: req.user.userId,
      ...data,
    });
    return res.status(200).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/attendance/live
 */
async function getLive(req, res, next) {
  try {
    const data = await attendanceService.getLive();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/attendance/logs
 */
async function getLogs(req, res, next) {
  try {
    let { from, to, dept, status, employeeId, page, limit } = req.query;

    // Employees may only view their own logs — prevent querying other users' data.
    // Also resolve the 'mine' alias sent by the mobile app.
    if (req.user.role === ROLES.EMPLOYEE) {
      employeeId = req.user.userId;
    } else if (employeeId === "mine") {
      employeeId = req.user.userId;
    }

    const result = await attendanceService.getLogs({
      from,
      to,
      dept,
      status,
      employeeId,
      page,
      limit,
    });
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/attendance/:id/override
 */
async function override(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const data = overrideSchema.parse(req.body);
    const log = await attendanceService.override(
      req.params.id,
      data,
      req.user.userId,
      req.ip,
    );
    return res.status(200).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
}

module.exports = { checkIn, checkOut, getLive, getLogs, override };
