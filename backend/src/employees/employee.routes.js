/**
 * @file employee.routes.js
 * @description Employee management routes with RBAC guards.
 * GET /            → MANAGER, HR, SUPER_ADMIN
 * POST /           → HR, SUPER_ADMIN
 * GET /:id         → MANAGER, HR, SUPER_ADMIN
 * PUT /:id         → HR, SUPER_ADMIN
 * DELETE /:id      → SUPER_ADMIN
 * PATCH /:id/deactivate    → SUPER_ADMIN
 * POST /:id/regenerate-qr  → SUPER_ADMIN, HR
 * @depends ../employees/employee.controller.js, ../middleware/rbac.js
 */

"use strict";

const express = require("express");
const router = express.Router();
const controller = require("./employee.controller");
const { requireRole } = require("../middleware/rbac");
const { logAudit } = require("../middleware/auditMiddleware");
const ROLES = require("@attendance/shared/constants/roles");

const { SUPER_ADMIN, HR, MANAGER } = ROLES;

router.get("/", requireRole(MANAGER, HR, SUPER_ADMIN), controller.getAll);

// Any authenticated employee can fetch their own record — no role restriction needed
router.get("/me", controller.getMe);
router.get(
  "/departments",
  requireRole(MANAGER, HR, SUPER_ADMIN),
  controller.getDepartments,
);
router.get(
  "/shifts",
  requireRole(MANAGER, HR, SUPER_ADMIN),
  controller.getShifts,
);
router.post(
  "/shifts",
  requireRole(HR, SUPER_ADMIN),
  logAudit("SHIFT_CREATED"),
  controller.createShift,
);
router.put(
  "/shifts/:id",
  requireRole(HR, SUPER_ADMIN),
  logAudit("SHIFT_UPDATED"),
  controller.updateShift,
);
router.delete(
  "/shifts/:id",
  requireRole(SUPER_ADMIN),
  logAudit("SHIFT_DELETED"),
  controller.removeShift,
);
router.post(
  "/",
  requireRole(HR, SUPER_ADMIN),
  logAudit("EMPLOYEE_CREATED"),
  controller.create,
);
router.get("/:id", requireRole(MANAGER, HR, SUPER_ADMIN), controller.getById);
router.put(
  "/:id",
  requireRole(HR, SUPER_ADMIN),
  logAudit("EMPLOYEE_UPDATED"),
  controller.update,
);
router.delete(
  "/:id",
  requireRole(SUPER_ADMIN),
  logAudit("EMPLOYEE_DELETED"),
  controller.remove,
);
router.patch(
  "/:id/deactivate",
  requireRole(SUPER_ADMIN),
  logAudit("EMPLOYEE_DEACTIVATED"),
  controller.deactivate,
);
router.post(
  "/:id/regenerate-qr",
  requireRole(SUPER_ADMIN, HR),
  logAudit("EMPLOYEE_QR_REGENERATED"),
  controller.regenerateQR,
);

module.exports = router;
