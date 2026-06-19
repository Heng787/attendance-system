/**
 * @file leave.routes.js
 * @description Leave request, balance, and policy routes.
 * Employee routes: /request, /my, /my/balances, /:id/cancel
 * Admin routes: /requests, /balances, /:id/approve, /:id/reject
 * Policy routes: /policy (GET all), /policy (POST), /policy/:id (PUT)
 * @depends ../leave/leave.controller.js, ../middleware/rbac.js
 */

'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./leave.controller');
const { requireRole } = require('../middleware/rbac');
const { logAudit } = require('../middleware/auditMiddleware');
const ROLES = require('@attendance/shared/constants/roles');

const { SUPER_ADMIN, HR, MANAGER, EMPLOYEE } = ROLES;

// --- Employee routes ---
router.post('/request', requireRole(EMPLOYEE), logAudit('LEAVE_REQUESTED'), controller.submitRequest);
router.get('/my', requireRole(EMPLOYEE), controller.getMyRequests);
router.get('/my/balances', requireRole(EMPLOYEE), controller.getMyBalances);
router.patch('/:id/cancel', requireRole(EMPLOYEE), logAudit('LEAVE_CANCELLED'), controller.cancel);

// --- Admin routes ---
router.get('/requests', requireRole(MANAGER, HR, SUPER_ADMIN), controller.getRequests);
router.get('/balances', requireRole(HR, SUPER_ADMIN), controller.getBalances);
router.post('/balances/allocate-bulk', requireRole(HR, SUPER_ADMIN), logAudit('LEAVE_BALANCES_BULK_ALLOCATED'), controller.allocateBulkGlobally);
router.patch('/:id/approve', requireRole(MANAGER, HR, SUPER_ADMIN), logAudit('LEAVE_APPROVED'), controller.approve);
router.patch('/:id/reject', requireRole(MANAGER, HR, SUPER_ADMIN), logAudit('LEAVE_REJECTED'), controller.reject);

// --- Policy routes ---
router.get('/policy', controller.getPolicy);  // all authenticated roles
router.post('/policy', requireRole(HR, SUPER_ADMIN), logAudit('LEAVE_POLICY_UPSERTED'), controller.upsertPolicy);
router.put('/policy/:id', requireRole(HR, SUPER_ADMIN), logAudit('LEAVE_POLICY_UPSERTED'), controller.upsertPolicy);

module.exports = router;