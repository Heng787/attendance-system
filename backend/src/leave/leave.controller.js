/**
 * @file leave.controller.js
 * @description Thin controller for leave request and balance routes.
 * Validates with Zod → calls leave/leavePolicy service → returns response.
 * @depends ../leave/leave.service.js, ../leave/leavePolicy.service.js, zod
 */

"use strict";

const { z } = require("zod");
const leaveService = require("./leave.service");
const leavePolicyService = require("./leavePolicy.service");
const LEAVE_TYPES = require("@attendance/shared/constants/leaveTypes");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const submitRequestSchema = z.object({
  type: z.enum(Object.values(LEAVE_TYPES)),
  // z.coerce.date() accepts any valid ISO date string (with or without timezone
  // offset), making this resilient to clients sending local or UTC timestamps.
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  reason: z.string().min(3).max(500).optional(),
  documentUrl: z.string().url().optional(),
  session: z
    .enum([
      "FULL_DAY",
      "MORNING",
      "AFTERNOON",
      "CUSTOM_HOURS",
      "FULL_DAYS",
      "CUSTOM_HOURS_PER_DAY",
    ])
    .default("FULL_DAY"),
  customHours: z
    .object({
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
    })
    .optional(),
});

const reviewSchema = z.object({
  reviewNote: z.string().optional(),
});

const leavePolicySchema = z.object({
  type: z.enum(Object.values(LEAVE_TYPES)),
  label: z.string().optional(),
  daysPerYear: z.number().min(0),
  daysPerMonth: z.number().min(0).nullable().optional(),
  requiresDocument: z.boolean().optional(),
  isPaid: z.boolean().optional(),
  carryOverCap: z.number().min(0).optional(),
  accrualType: z.enum(["UPFRONT", "MONTHLY"]).optional(),
});

const allocateBulkGloballySchema = z.object({
  ANNUAL: z.number().min(0).nullable().optional(),
  PERSONAL: z.number().min(0).nullable().optional(),
  NON_PERSONAL: z.number().min(0).nullable().optional(),
});

// --- Leave Requests ---

async function submitRequest(req, res, next) {
  try {
    const data = submitRequestSchema.parse(req.body);
    const request = await leaveService.submitRequest(req.user.userId, data);
    return res.status(201).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
}

async function getMyRequests(req, res, next) {
  try {
    const result = await leaveService.getMyRequests(req.user.userId, req.query);
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

async function getMyBalances(req, res, next) {
  try {
    const { year } = req.query;
    const data = await leaveService.getMyBalances(
      req.user.userId,
      year ? parseInt(year, 10) : undefined,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getRequests(req, res, next) {
  try {
    const { status, type, dept, page, limit } = req.query;
    const result = await leaveService.getRequests({
      status,
      type,
      dept,
      page,
      limit,
    });
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

async function getBalances(req, res, next) {
  try {
    const { year, employeeId } = req.query;
    const data = await leaveService.getBalances(
      year ? parseInt(year, 10) : undefined,
      employeeId,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function approve(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const { reviewNote } = reviewSchema.parse(req.body);
    const request = await leaveService.approve(
      req.params.id,
      req.user.userId,
      reviewNote,
    );
    return res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
}

async function reject(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const { reviewNote } = reviewSchema.parse(req.body);
    const request = await leaveService.reject(
      req.params.id,
      req.user.userId,
      reviewNote,
    );
    return res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
}

async function cancel(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const request = await leaveService.cancelRequest(
      req.params.id,
      req.user.userId,
    );
    return res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
}

// --- Leave Policy ---

async function getPolicy(req, res, next) {
  try {
    const data = await leavePolicyService.getAll();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function upsertPolicy(req, res, next) {
  try {
    const data = leavePolicySchema.parse(req.body);
    const policy = await leavePolicyService.upsert(
      data.type,
      data,
      req.user.userId,
      req.ip,
    );
    return res.status(200).json({ success: true, data: policy });
  } catch (err) {
    next(err);
  }
}

async function allocateBulkGlobally(req, res, next) {
  try {
    const data = allocateBulkGloballySchema.parse(req.body);
    const result = await leavePolicyService.allocateBulkGlobally(
      data,
      req.user.userId,
      req.ip,
    );
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  submitRequest,
  getMyRequests,
  getMyBalances,
  getRequests,
  getBalances,
  approve,
  reject,
  cancel,
  getPolicy,
  upsertPolicy,
  allocateBulkGlobally,
};
