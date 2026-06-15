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
const ROLES = require('@attendance/shared/constants/roles');

const { SUPER_ADMIN, HR, MANAGER, EMPLOYEE } = ROLES;

// --- Employee routes ---
router.post('/request', requireRole(EMPLOYEE), controller.submitRequest);
router.get('/my', requireRole(EMPLOYEE), controller.getMyRequests);
router.get('/my/balances', requireRole(EMPLOYEE), controller.getMyBalances);
router.patch('/:id/cancel', requireRole(EMPLOYEE), controller.cancel);

// --- Admin routes ---
router.get('/requests', requireRole(MANAGER, HR, SUPER_ADMIN), controller.getRequests);
router.get('/balances', requireRole(HR, SUPER_ADMIN), controller.getBalances);
router.patch('/:id/approve', requireRole(MANAGER, HR, SUPER_ADMIN), controller.approve);
router.patch('/:id/reject', requireRole(MANAGER, HR, SUPER_ADMIN), controller.reject);

// --- Policy routes ---
router.get('/policy', controller.getPolicy);  // all authenticated roles
router.post('/policy', requireRole(HR, SUPER_ADMIN), controller.upsertPolicy);
router.put('/policy/:id', requireRole(HR, SUPER_ADMIN), controller.upsertPolicy);

module.exports = router;