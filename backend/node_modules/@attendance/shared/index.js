/**
 * @file index.js
 * @description Shared library barrel export.
 * Re-exports all constants and utilities for convenience.
 */

'use strict';

const ROLES = require('./constants/roles');
const LEAVE_TYPES = require('./constants/leaveTypes');
const ATTENDANCE_STATUS = require('./constants/attendanceStatus');
const GEOFENCE = require('./constants/geofence');
const dateTime = require('./utils/dateTime');
const validators = require('./utils/validators');

module.exports = {
  ROLES,
  LEAVE_TYPES,
  ATTENDANCE_STATUS,
  GEOFENCE,
  ...dateTime,
  ...validators,
};
