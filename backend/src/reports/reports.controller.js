/**
 * @file reports.controller.js
 * @description Thin controller for reporting routes.
 * Validates query params → calls reports.service → returns response.
 * @depends ../reports/reports.service.js
 */

'use strict';

const reportsService = require('./reports.service');

/**
 * GET /api/reports/punctuality?from=&to=&dept=
 */
async function punctuality(req, res, next) {
  try {
    const { from, to, dept } = req.query;
    const data = await reportsService.punctuality({ from, to, dept });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/overtime?from=&to=&dept=
 */
async function overtime(req, res, next) {
  try {
    const { from, to, dept } = req.query;
    const data = await reportsService.overtime({ from, to, dept });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/leave?from=&to=&type=
 */
async function leave(req, res, next) {
  try {
    const { from, to, type } = req.query;
    const data = await reportsService.leave({ from, to, type });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/headcount
 */
async function headcount(req, res, next) {
  try {
    const data = await reportsService.headcount();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { punctuality, overtime, leave, headcount };