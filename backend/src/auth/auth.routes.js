/**
 * @file auth.routes.js
 * @description Routes for authentication — no auth middleware required.
 * POST /login, POST /refresh, POST /logout
 * @depends ../auth/auth.controller.js
 */

'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./auth.controller');

router.post('/login', controller.login);
router.post('/refresh', controller.refreshToken);
router.post('/logout', controller.logout);

module.exports = router;