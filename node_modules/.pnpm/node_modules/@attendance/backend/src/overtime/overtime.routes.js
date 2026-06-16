/**
 * @file overtime.routes.js
 * @description Overtime request routes — MANAGER, HR, SUPER_ADMIN only.
 * GET  /              → getAll (with filters)
 * PATCH /:id/approve  → approve
 * PATCH /:id/reject   → reject
 * @depends ../overtime/overtime.controller.js, ../middleware/rbac.js
 */

'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./overtime.controller');
const { requireRole } = require('../middleware/rbac');
const { logAudit } = require('../middleware/auditMiddleware');
const ROLES = require('@attendance/shared/constants/roles');

const { SUPER_ADMIN, HR, MANAGER } = ROLES;

router.get('/', requireRole(MANAGER, HR, SUPER_ADMIN), controller.getAll);
router.patch('/:id/approve', requireRole(MANAGER, HR, SUPER_ADMIN), logAudit('OVERTIME_APPROVED'), controller.approve);
router.patch('/:id/reject', requireRole(MANAGER, HR, SUPER_ADMIN), logAudit('OVERTIME_REJECTED'), controller.reject);

module.exports = router;