/**
 * @file employee.routes.js
 * @description Employee management routes with RBAC guards.
 * GET /            → MANAGER, HR, SUPER_ADMIN
 * POST /           → HR, SUPER_ADMIN
 * GET /:id         → MANAGER, HR, SUPER_ADMIN
 * PUT /:id         → HR, SUPER_ADMIN
 * PATCH /:id/deactivate    → SUPER_ADMIN
 * POST /:id/regenerate-qr  → SUPER_ADMIN, HR
 * @depends ../employees/employee.controller.js, ../middleware/rbac.js
 */

'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./employee.controller');
const { requireRole } = require('../middleware/rbac');
const ROLES = require('@attendance/shared/constants/roles');

const { SUPER_ADMIN, HR, MANAGER } = ROLES;

router.get('/', requireRole(MANAGER, HR, SUPER_ADMIN), controller.getAll);
router.get('/departments', requireRole(MANAGER, HR, SUPER_ADMIN), controller.getDepartments);
router.get('/shifts', requireRole(MANAGER, HR, SUPER_ADMIN), controller.getShifts);
router.post('/', requireRole(HR, SUPER_ADMIN), controller.create);
router.get('/:id', requireRole(MANAGER, HR, SUPER_ADMIN), controller.getById);
router.put('/:id', requireRole(HR, SUPER_ADMIN), controller.update);
router.patch('/:id/deactivate', requireRole(SUPER_ADMIN), controller.deactivate);
router.post('/:id/regenerate-qr', requireRole(SUPER_ADMIN, HR), controller.regenerateQR);

module.exports = router;