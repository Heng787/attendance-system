/**
 * @file validators.js
 * @description Zod schemas for shared validation logic.
 * @depends zod
 */

const { z } = require('zod');
const ROLES = require('../constants/roles');
const LEAVE_TYPES = require('../constants/leaveTypes');

const employeeSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6).optional(), // optional for updates
  phone: z.string().optional(),
  role: z.enum(Object.values(ROLES)),
  departmentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId').optional(),
  shiftId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId').optional(),
  isActive: z.boolean().optional()
});

const leaveRequestSchema = z.object({
  type: z.enum(Object.values(LEAVE_TYPES)),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  reason: z.string().min(5),
  documentUrl: z.string().url().optional()
});

const attendanceCheckInSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  method: z.enum(['QR', 'TAP']),
  qrToken: z.string().optional()
});

const attendanceCheckOutSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  method: z.enum(['QR', 'TAP'])
});

module.exports = {
  employeeSchema,
  leaveRequestSchema,
  attendanceCheckInSchema,
  attendanceCheckOutSchema
};
