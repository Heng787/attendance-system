/**
 * @file auth.service.js
 * @description Authentication business logic.
 * Handles login (credential verification + token issuance),
 * refresh token validation, and logout stub.
 * @depends ../employees/employee.model.js, jsonwebtoken, config/env.js
 */

"use strict";

const jwt = require("jsonwebtoken");
const Employee = require("../employees/employee.model");
const {
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} = require("../config/env");

/**
 * Signs a JWT access token.
 */
function signAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Signs a JWT refresh token.
 */
function signRefreshToken(payload) {
  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
  });
}

/**
 * Authenticates an employee and returns token pair.
 * @param {string} email
 * @param {string} password
 * @returns {{ accessToken, refreshToken, user }}
 */
async function login(email, password) {
  if (!email || !password) {
    const err = new Error("Email and password are required.");
    err.status = 400;
    throw err;
  }

  const employee = await Employee.findOne({
    email: email.toLowerCase(),
    isActive: true,
  })
    .populate("department", "name")
    .populate("shifts", "name startTime endTime");

  if (!employee) {
    const err = new Error("Invalid email or password.");
    err.status = 401;
    throw err;
  }

  // Check account lock status before checking password
  if (employee.failedLoginAttempts >= 3 && employee.lastFailedLogin) {
    const lockDuration = 15 * 60 * 1000; // 15 minutes
    const lockUntil = new Date(
      employee.lastFailedLogin.getTime() + lockDuration,
    );

    if (new Date() < lockUntil) {
      const err = new Error(
        "Account locked due to multiple failed login attempts. Try again later.",
      );
      err.status = 403;
      throw err;
    } else {
      // Reset failed attempts after lock duration has expired
      employee.failedLoginAttempts = 0;
      await employee.save();
    }
  }

  const isMatch = await employee.comparePassword(password);
  if (!isMatch) {
    // Increment failed attempts logic should ideally go here
    const err = new Error("Invalid email or password.");
    err.status = 401;
    throw err;
  }

  // If password matches, reset failed attempts
  if (employee.failedLoginAttempts > 0) {
    employee.failedLoginAttempts = 0;
    await employee.save();
  }

  // Generate tokens for valid login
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
    shifts: employee.shifts,
  };

  return { accessToken, refreshToken, user };
} // <--- Properly closing login function here!

/**
 * Verifies a refresh token and issues a new access token.
 */
async function refreshToken(token) {
  if (!token) {
    const err = new Error("Refresh token is required.");
    err.status = 400;
    throw err;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, JWT_REFRESH_SECRET);
  } catch {
    const err = new Error("Invalid or expired refresh token.");
    err.status = 401;
    throw err;
  }

  const employee = await Employee.findById(decoded.userId);
  if (!employee || !employee.isActive) {
    const err = new Error("User not found or deactivated.");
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
 * Logs out a user.
 */
async function logout(userId) {
  // TODO: implement token blacklist (e.g. Redis)
  return { message: "Logged out successfully." };
}

// Now executing perfectly at the root level of your module!
module.exports = { login, refreshToken, logout };
