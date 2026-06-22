/**
 * @file employee.controller.js
 * @description Thin controller for employee routes.
 * Validates with Zod → calls employee.service → returns standardized response.
 * @depends ../employees/employee.service.js, zod
 */

"use strict";

const { z } = require("zod");
const employeeService = require("./employee.service");
const ROLES = require("@attendance/shared/constants/roles");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const objectIdOrEmptySchema = z
  .union([
    z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format"),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((val) => (val === "" || val === null ? undefined : val));

const createEmployeeSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  role: z.enum(Object.values(ROLES)).default(ROLES.EMPLOYEE),
  department: objectIdOrEmptySchema,
  shifts: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/))
    .optional()
    .default([]),
  geofenceZones: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/))
    .optional()
    .default([]),
  isActive: z.boolean().optional(),
  fcmToken: z.string().optional(),
});

const updateEmployeeSchema = createEmployeeSchema
  .partial()
  .omit({ password: true })
  .extend({
    password: z.string().min(6).optional(),
  });

/**
 * GET /api/employees
 */
async function getAll(req, res, next) {
  try {
    const { page, limit, dept, role, isActive, search } = req.query;
    const result = await employeeService.getAll({
      page,
      limit,
      dept,
      role,
      isActive,
      search,
    });
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/employees
 */
async function create(req, res, next) {
  try {
    const data = createEmployeeSchema.parse(req.body);
    const employee = await employeeService.create(
      data,
      req.user.userId,
      req.ip,
    );
    req._auditAfter = { ...employee.toObject(), passwordHash: "[REDACTED]" };
    return res.status(201).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/employees/me
 * Returns the currently authenticated user's own employee record.
 */
async function getMe(req, res, next) {
  try {
    const employee = await employeeService.getById(req.user.userId);
    return res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/employees/:id
 */
async function getById(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const employee = await employeeService.getById(req.params.id);
    return res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/employees/:id
 */
async function update(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const data = updateEmployeeSchema.parse(req.body);

    // Capture before state for auditing
    const beforeObj = await employeeService.getById(req.params.id);
    req._auditBefore = { ...beforeObj.toObject(), passwordHash: "[REDACTED]" };

    const employee = await employeeService.update(
      req.params.id,
      data,
      req.user.userId,
      req.ip,
    );
    req._auditAfter = employee.toObject();
    return res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/employees/:id/deactivate
 */
async function deactivate(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);

    // Capture before state for auditing
    const beforeObj = await employeeService.getById(req.params.id);
    req._auditBefore = { ...beforeObj.toObject(), passwordHash: "[REDACTED]" };

    const employee = await employeeService.deactivate(
      req.params.id,
      req.user.userId,
      req.ip,
    );
    req._auditAfter = { isActive: false };
    return res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/employees/:id/regenerate-qr
 */
async function regenerateQR(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);

    // Capture before state for auditing
    const beforeObj = await employeeService.getById(req.params.id);
    req._auditBefore = { qrToken: beforeObj.qrToken };

    const result = await employeeService.regenerateQR(
      req.params.id,
      req.user.userId,
      req.ip,
    );
    req._auditAfter = { qrToken: result.qrToken };
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/employees/:id
 */
async function remove(req, res, next) {
  try {
    const employee = await employeeService.remove(
      req.params.id,
      req.user.userId,
      req.ip,
    );
    req._auditAfter = { ...employee.toObject(), passwordHash: "[REDACTED]" };
    return res
      .status(200)
      .json({ success: true, message: "Employee deleted successfully" });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/employees/departments
 */
async function getDepartments(req, res, next) {
  try {
    const departments = await employeeService.getDepartments();
    return res.status(200).json({ success: true, data: departments });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/employees/shifts
 */
async function getShifts(req, res, next) {
  try {
    const shifts = await employeeService.getShifts();
    return res.status(200).json({ success: true, data: shifts });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/employees/shifts
 */
async function createShift(req, res, next) {
  try {
    const shift = await employeeService.createShift(req.body);
    return res.status(201).json({ success: true, data: shift });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/employees/shifts/:id
 */
async function updateShift(req, res, next) {
  try {
    const shift = await employeeService.updateShift(req.params.id, req.body);
    return res.status(200).json({ success: true, data: shift });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/employees/shifts/:id
 */
async function removeShift(req, res, next) {
  try {
    await employeeService.removeShift(req.params.id);
    return res
      .status(200)
      .json({ success: true, message: "Shift deleted successfully" });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAll,
  create,
  getMe,
  getById,
  update,
  deactivate,
  remove,
  regenerateQR,
  getDepartments,
  getShifts,
  createShift,
  updateShift,
  removeShift,
};
