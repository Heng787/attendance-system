/**
 * @file overtime.controller.js
 * @description Thin controller for overtime routes.
 * Validates with Zod → calls overtime.service → returns response.
 * @depends ../overtime/overtime.service.js, zod
 */

'use strict';

const { z } = require('zod');
const overtimeService = require('./overtime.service');

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

/**
 * GET /api/overtime
 */
async function getAll(req, res, next) {
  try {
    const { status, from, to, dept, page, limit } = req.query;
    const result = await overtimeService.getAll({ status, from, to, dept, page, limit });
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/overtime/:id/approve
 */
async function approve(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const request = await overtimeService.approve(req.params.id, req.user.userId, req.ip);
    return res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/overtime/:id/reject
 */
async function reject(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const request = await overtimeService.reject(req.params.id, req.user.userId, req.ip);
    return res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, approve, reject };