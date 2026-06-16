/**
 * @file geofence.controller.js
 * @description Thin controller for geofence zone CRUD routes.
 * Validates with Zod → calls geofence.service → returns response.
 * @depends ../geofence/geofence.service.js, zod
 */

'use strict';

const { z } = require('zod');
const geofenceService = require('./geofence.service');

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const geofenceSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  siteName: z.string().optional(),
  center: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  radiusMeters: z.number().min(1).optional(),
  isActive: z.boolean().optional(),
});

const updateGeofenceSchema = geofenceSchema.partial();

/**
 * GET /api/geofence
 */
async function getAll(req, res, next) {
  try {
    const data = await geofenceService.getAll();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/geofence
 */
async function create(req, res, next) {
  try {
    const data = geofenceSchema.parse(req.body);
    const zone = await geofenceService.create(data, req.user.userId, req.ip);
    req._auditAfter = zone.toObject();
    return res.status(201).json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/geofence/:id
 */
async function update(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);
    const data = updateGeofenceSchema.parse(req.body);
    
    // Capture before state
    const beforeObj = await geofenceService.getById(req.params.id);
    req._auditBefore = beforeObj ? beforeObj.toObject() : null;

    const zone = await geofenceService.update(req.params.id, data, req.user.userId, req.ip);
    req._auditAfter = zone.toObject();
    return res.status(200).json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/geofence/:id
 */
async function remove(req, res, next) {
  try {
    objectIdSchema.parse(req.params.id);

    // Capture before state
    const beforeObj = await geofenceService.getById(req.params.id);
    req._auditBefore = beforeObj ? beforeObj.toObject() : null;

    const result = await geofenceService.remove(req.params.id, req.user.userId, req.ip);
    req._auditAfter = null;
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, create, update, remove };