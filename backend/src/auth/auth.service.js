/**
 * @file auth.service.js
 * @description Authentication business logic.
 * Handles login (credential verification + token issuance),
 * refresh token validation, and logout stub.
 * @depends ../employees/employee.model.js, jsonwebtoken, config/env.js
 */

'use strict';

const jwt = require('jsonwebtoken');
const Employee = require('../employees/employee.model');
const { JWT_SECRET, JWT_REFRESH_SECRET, JWT_EXPIRES_IN, JWT_REFRESH_EXPIRES_IN } = require('../config/env');

/**
 * Signs a JWT access token.
 * @param {object} payload - { userId, role, email }
 * @returns {string}
 */
function signAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Signs a JWT refresh token.
 * @param {object} payload - { userId }
 * @returns {string}
 */
function signRefreshToken(payload) {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
}

/**
 * Authenticates an employee and returns token pair.
 * @param {string} email
 * @param {string} password
 * @returns {{ accessToken, refreshToken, user }}
 */
async function login(email, password) {
  if (!email || !password) {
    const err = new Error('Email and password are required.');
    err.status = 400;
    throw err;
  }

  const employee = await Employee.findOne({ email: email.toLowerCase(), isActive: true })
    .populate('department', 'name')
    .populate('shift', 'name startTime endTime');

  if (!employee) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  const isMatch = await employee.comparePassword(password);
  if (!isMatch) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  const tokenPayload = {
    userId: employee._id.toString(),
    role: employee.role,
    email: employee.email,
  };

  const accessToken = signAccessToken(tokenPayload);
  const refreshToken = signRefreshToken({ userId: employee._id.toString() });

  const user = {
    id: employee._id,
    name: employee.name,
    email: employee.email,
    role: employee.role,
    department: employee.department,
    shift: employee.shift,
  };

  return { accessToken, refreshToken, user };
}

/**
 * Verifies a refresh token and issues a new access token.
 * @param {string} token - Refresh token
 * @returns {{ accessToken }}
 */
async function refreshToken(token) {
  if (!token) {
    const err = new Error('Refresh token is required.');
    err.status = 400;
    throw err;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, JWT_REFRESH_SECRET);
  } catch {
    const err = new Error('Invalid or expired refresh token.');
    err.status = 401;
    throw err;
  }

  const employee = await Employee.findById(decoded.userId);
  if (!employee || !employee.isActive) {
    const err = new Error('User not found or deactivated.');
    err.status = 401;
    throw err;
  }

  const accessToken = signAccessToken({
    userId: employee._id.toString(),
    role: employee.role,
    email: employee.email,
  });

  return { accessToken };
}

/**
 * Logs out a user. Stub — token blacklist can be added in the future.
 * @param {string} userId
 */
async function logout(userId) {
  // TODO: implement token blacklist (e.g. Redis)
  return { message: 'Logged out successfully.' };
}

module.exports = { login, refreshToken, logout };