/**
 * @file attendance.routes.js
 * @description Attendance routes with role-scoped access.
 * POST /checkin    → EMPLOYEE only
 * POST /checkout   → EMPLOYEE only
 * GET  /live       → MANAGER, HR, SUPER_ADMIN
 * GET  /logs       → MANAGER, HR, SUPER_ADMIN
 * PATCH /:id/override → HR, SUPER_ADMIN
 * @depends ../attendance/attendance.controller.js, ../middleware/rbac.js
 */

"use strict";

const express = require("express");
const router = express.Router();
const controller = require("./attendance.controller");
const { requireRole } = require("../middleware/rbac");
const ROLES = require("@attendance/shared/constants/roles");

const { SUPER_ADMIN, HR, MANAGER, EMPLOYEE } = ROLES;

// NOTE: Order matters — specific paths before :id params
router.post("/checkin", requireRole(EMPLOYEE), controller.checkIn);
router.post("/checkout", requireRole(EMPLOYEE), controller.checkOut);
router.get("/live", requireRole(MANAGER, HR, SUPER_ADMIN), controller.getLive);
// EMPLOYEE can access their own logs; MANAGER/HR/SUPER_ADMIN can query all logs
router.get(
  "/logs",
  requireRole(EMPLOYEE, MANAGER, HR, SUPER_ADMIN),
  controller.getLogs,
);
router.patch(
  "/:id/override",
  requireRole(HR, SUPER_ADMIN),
  controller.override,
);

module.exports = router;
