/**
 * @file geofence.routes.js
 * @description Geofence zone routes — SUPER_ADMIN only for writes.
 * GET    /      → getAll
 * POST   /      → create
 * PUT    /:id   → update
 * DELETE /:id   → remove
 * @depends ../geofence/geofence.controller.js, ../middleware/rbac.js
 */

"use strict";

const express = require("express");
const router = express.Router();
const controller = require("./geofence.controller");
const { requireRole } = require("../middleware/rbac");
const { logAudit } = require("../middleware/auditMiddleware");
const ROLES = require("@attendance/shared/constants/roles");

const { SUPER_ADMIN, HR } = ROLES;

router.get("/", requireRole(SUPER_ADMIN, HR), controller.getAll);
router.post(
  "/",
  requireRole(SUPER_ADMIN),
  logAudit("GEOFENCE_CREATED"),
  controller.create,
);
router.put(
  "/:id",
  requireRole(SUPER_ADMIN),
  logAudit("GEOFENCE_UPDATED"),
  controller.update,
);
router.delete(
  "/:id",
  requireRole(SUPER_ADMIN),
  logAudit("GEOFENCE_DELETED"),
  controller.remove,
);

module.exports = router;
