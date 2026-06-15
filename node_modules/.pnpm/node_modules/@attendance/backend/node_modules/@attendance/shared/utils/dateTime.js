/**
 * @file dateTime.js
 * @description Utilities for distance calculations and time evaluations.
 * @depends None
 */

/**
 * Calculates the great-circle distance between two points on the Earth.
 * @param {object} p1 - { lat, lng }
 * @param {object} p2 - { lat, lng }
 * @returns {number} Distance in meters.
 */
function haversineDistance(p1, p2) {
  const R = 6371e3; // Earth radius in meters
  const toRadians = deg => (deg * Math.PI) / 180;
  
  const phi1 = toRadians(p1.lat);
  const phi2 = toRadians(p2.lat);
  const deltaPhi = toRadians(p2.lat - p1.lat);
  const deltaLambda = toRadians(p2.lng - p1.lng);

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Checks if check-in time is late relative to shift start + grace period.
 * @param {Date} checkInTime - Actual check-in time
 * @param {string} shiftStartTime - "HH:mm"
 * @param {number} gracePeriodMinutes - Grace period in minutes
 * @returns {boolean}
 */
function isLate(checkInTime, shiftStartTime, gracePeriodMinutes) {
  const [hours, minutes] = shiftStartTime.split(':').map(Number);
  const shiftStart = new Date(checkInTime);
  shiftStart.setUTCHours(hours, minutes, 0, 0);
  
  const lateThreshold = new Date(shiftStart.getTime() + gracePeriodMinutes * 60000);
  return checkInTime > lateThreshold;
}

/**
 * Checks if check-out time is early relative to shift end - early out minutes.
 * @param {Date} checkOutTime - Actual check-out time
 * @param {string} shiftEndTime - "HH:mm"
 * @param {number} earlyOutMinutes - Allowed early out minutes
 * @returns {boolean}
 */
function isEarlyOut(checkOutTime, shiftEndTime, earlyOutMinutes) {
  const [hours, minutes] = shiftEndTime.split(':').map(Number);
  const shiftEnd = new Date(checkOutTime);
  shiftEnd.setUTCHours(hours, minutes, 0, 0);
  
  const earlyThreshold = new Date(shiftEnd.getTime() - earlyOutMinutes * 60000);
  return checkOutTime < earlyThreshold;
}

/**
 * Calculates overtime minutes if check-out is past shift end.
 * @param {Date} checkOutTime 
 * @param {string} shiftEndTime - "HH:mm"
 * @returns {number} Overtime in minutes (0 if not overtime).
 */
function calcOT(checkOutTime, shiftEndTime) {
  const [hours, minutes] = shiftEndTime.split(':').map(Number);
  const shiftEnd = new Date(checkOutTime);
  shiftEnd.setUTCHours(hours, minutes, 0, 0);
  
  if (checkOutTime <= shiftEnd) return 0;
  return Math.floor((checkOutTime - shiftEnd) / 60000);
}

module.exports = {
  haversineDistance,
  isLate,
  isEarlyOut,
  calcOT
};
