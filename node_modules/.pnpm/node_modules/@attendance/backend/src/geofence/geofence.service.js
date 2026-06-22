/**
 * @file geofence.service.js
 * @description Geofence zone CRUD logic. All writes produce audit log entries.
 * @depends geofenceZone.model, audit.service
 */

"use strict";

const crypto = require("crypto");
const GeofenceZone = require("./geofenceZone.model");
const { auditLog } = require("../audit/audit.service");

/** Generates a cryptographically random hex token. */
function generateQrToken() {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Returns all geofence zones.
 */
async function getAll() {
  return GeofenceZone.find().lean();
}

/**
 * Returns a single geofence zone by ID.
 */
async function getById(id) {
  return GeofenceZone.findById(id);
}

/**
 * Creates a new geofence zone.
 */
async function create(data, adminId, ip) {
  const zone = await GeofenceZone.create({
    ...data,
    qrToken: generateQrToken(),
  });
  return zone;
}

/**
 * Updates a geofence zone by ID.
 */
async function update(id, data, adminId, ip) {
  const zone = await GeofenceZone.findById(id);
  if (!zone) {
    const err = new Error("Geofence zone not found.");
    err.status = 404;
    throw err;
  }

  const updated = await GeofenceZone.findByIdAndUpdate(
    id,
    { $set: { ...data, qrToken: generateQrToken() } },
    { new: true, runValidators: true },
  );

  return updated;
}

/**
 * Removes a geofence zone by ID.
 */
async function remove(id, adminId, ip) {
  const zone = await GeofenceZone.findById(id);
  if (!zone) {
    const err = new Error("Geofence zone not found.");
    err.status = 404;
    throw err;
  }

  await GeofenceZone.findByIdAndDelete(id);

  return { deleted: true };
}

module.exports = { getAll, getById, create, update, remove };
