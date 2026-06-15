/**
 * @file geofence.service.js
 * @description Geofence zone CRUD logic. All writes produce audit log entries.
 * @depends geofenceZone.model, audit.service
 */

'use strict';

const GeofenceZone = require('./geofenceZone.model');
const { auditLog } = require('../audit/audit.service');

/**
 * Returns all geofence zones.
 */
async function getAll() {
  return GeofenceZone.find().lean();
}

/**
 * Creates a new geofence zone.
 */
async function create(data, adminId, ip) {
  const zone = await GeofenceZone.create(data);

  await auditLog({
    adminId,
    action: 'GEOFENCE_CREATED',
    targetCollection: 'geofencezones',
    targetId: zone._id,
    before: null,
    after: zone.toObject(),
    ip,
  });

  return zone;
}

/**
 * Updates a geofence zone by ID.
 */
async function update(id, data, adminId, ip) {
  const zone = await GeofenceZone.findById(id);
  if (!zone) {
    const err = new Error('Geofence zone not found.');
    err.status = 404;
    throw err;
  }

  const before = zone.toObject();
  const updated = await GeofenceZone.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  );

  await auditLog({
    adminId,
    action: 'GEOFENCE_UPDATED',
    targetCollection: 'geofencezones',
    targetId: id,
    before,
    after: updated.toObject(),
    ip,
  });

  return updated;
}

/**
 * Removes a geofence zone by ID.
 */
async function remove(id, adminId, ip) {
  const zone = await GeofenceZone.findById(id);
  if (!zone) {
    const err = new Error('Geofence zone not found.');
    err.status = 404;
    throw err;
  }

  const before = zone.toObject();
  await GeofenceZone.findByIdAndDelete(id);

  await auditLog({
    adminId,
    action: 'GEOFENCE_DELETED',
    targetCollection: 'geofencezones',
    targetId: id,
    before,
    after: null,
    ip,
  });

  return { deleted: true };
}

module.exports = { getAll, create, update, remove };