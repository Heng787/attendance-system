/**
 * @file reports.routes.js
 * @description Reporting routes — MANAGER, HR, SUPER_ADMIN only.
 * GET /punctuality  → punctuality report
 * GET /overtime     → overtime report
 * GET /leave        → leave report
 * GET /headcount    → headcount report
 * @depends ../reports/reports.controller.js, ../middleware/rbac.js
 */

'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./reports.controller');
const { requireRole } = require('../middleware/rbac');
const ROLES = require('@attendance/shared/constants/roles');

const { SUPER_ADMIN, HR, MANAGER } = ROLES;

router.get('/punctuality', requireRole(MANAGER, HR, SUPER_ADMIN), controller.punctuality);
router.get('/overtime', requireRole(MANAGER, HR, SUPER_ADMIN), controller.overtime);
router.get('/leave', requireRole(MANAGER, HR, SUPER_ADMIN), controller.leave);
router.get('/headcount', requireRole(MANAGER, HR, SUPER_ADMIN), controller.headcount);

module.exports = router;