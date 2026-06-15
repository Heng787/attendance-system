/**
 * @file audit.routes.js
 * @description Audit log routes — SUPER_ADMIN only.
 * GET /  → getAll with filters (?adminId=&action=&from=&to=)
 * @depends ../audit/audit.controller.js, ../middleware/rbac.js
 */

'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./audit.controller');
const { requireRole } = require('../middleware/rbac');
const ROLES = require('@attendance/shared/constants/roles');

router.get('/', requireRole(ROLES.SUPER_ADMIN), controller.getAll);

module.exports = router;