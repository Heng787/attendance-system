/**
 * @file notification.service.js
 * @description FCM push notification stubs.
 * Each function logs its payload — replace with FCM Admin SDK calls in production.
 * @depends none (stubs only)
 */

'use strict';

/**
 * TODO: replace with FCM push via fcm_server_key
 * Notifies a manager of an employee geofence violation at check-in.
 * @param {string} employeeId
 * @param {string} managerId
 * @param {string} logId
 */
async function notifyGeofenceViolation(employeeId, managerId, logId) {
  console.log('[FCM STUB] notifyGeofenceViolation', { employeeId, managerId, logId });
}

/**
 * TODO: replace with FCM push via fcm_server_key
 * Notifies an employee that their leave request was approved.
 * @param {string} employeeId
 * @param {string} requestId
 */
async function notifyLeaveApproved(employeeId, requestId) {
  console.log('[FCM STUB] notifyLeaveApproved', { employeeId, requestId });
}

/**
 * TODO: replace with FCM push via fcm_server_key
 * Notifies an employee that their leave request was rejected.
 * @param {string} employeeId
 * @param {string} requestId
 * @param {string} reason
 */
async function notifyLeaveRejected(employeeId, requestId, reason) {
  console.log('[FCM STUB] notifyLeaveRejected', { employeeId, requestId, reason });
}

/**
 * TODO: replace with FCM push via fcm_server_key
 * Notifies a manager that an employee checked in late.
 * @param {string} managerId
 * @param {string} employeeId
 */
async function notifyLateCheckin(managerId, employeeId) {
  console.log('[FCM STUB] notifyLateCheckin', { managerId, employeeId });
}

/**
 * TODO: replace with FCM push via fcm_server_key
 * Notifies a manager that an overtime request is pending review.
 * @param {string} managerId
 * @param {string} requestId
 */
async function notifyOvertimePending(managerId, requestId) {
  console.log('[FCM STUB] notifyOvertimePending', { managerId, requestId });
}

module.exports = {
  notifyGeofenceViolation,
  notifyLeaveApproved,
  notifyLeaveRejected,
  notifyLateCheckin,
  notifyOvertimePending,
};