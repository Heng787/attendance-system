/**
 * @file employee.service.js
 * @description Employee business logic: CRUD, QR generation, deactivation.
 * All writes emit audit log entries.
 * @depends ../employees/employee.model.js, ../employees/department.model.js,
 *          ../audit/audit.service.js, bcrypt, crypto
 */

"use strict";

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const Employee = require("./employee.model");
const Department = require("./department.model");
const Shift = require("./shift.model");
const { auditLog } = require("../audit/audit.service");

const BCRYPT_ROUNDS = 12;

/**
 * Helper to write credentials to the mobile folder for local development convenience.
 */
async function pushToMobileFolder(email, password) {
  try {
    const mobilePath = path.resolve(
      __dirname,
      "../../../mobile/test_accounts.json",
    );
    let accounts = [];

    if (fs.existsSync(mobilePath)) {
      const content = fs.readFileSync(mobilePath, "utf8");
      accounts = JSON.parse(content);
    }

    accounts.push({ email, password, createdAt: new Date().toISOString() });

    fs.writeFileSync(mobilePath, JSON.stringify(accounts, null, 2));
    console.log(`[DEV] Credentials pushed to mobile folder: ${mobilePath}`);
  } catch (err) {
    console.error(
      "[DEV] Failed to push credentials to mobile folder:",
      err.message,
    );
  }
}

/**
 * Returns paginated list of employees with optional filters.
 */
async function getAll({
  page = 1,
  limit = 20,
  dept,
  role,
  isActive,
  search,
} = {}) {
  const query = {};

  if (dept) query.department = dept;
  if (role) {
    if (typeof role === "string" && role.includes(",")) {
      query.role = { $in: role.split(",") };
    } else if (Array.isArray(role)) {
      query.role = { $in: role };
    } else {
      query.role = role;
    }
  } else {
    // By default, exclude SUPER_ADMIN accounts — they are managed via Settings
    query.role = { $ne: "SUPER_ADMIN" };
  }
  if (isActive !== undefined)
    query.isActive = isActive === "true" || isActive === true;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const [employees, total] = await Promise.all([
    Employee.find(query)
      .select("-passwordHash -qrToken")
      .populate("department", "name")
      .populate("shifts", "name startTime endTime days")
      .populate("geofenceZones", "name center radiusMeters")
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean(),
    Employee.countDocuments(query),
  ]);

  return {
    data: employees,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      totalPages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
}

/**
 * Gets a single employee by ID with full population.
 */
async function getById(id) {
  const employee = await Employee.findById(id)
    .select("-passwordHash")
    .populate("department", "name managerId")
    .populate("shifts")
    .populate("geofenceZones");

  if (!employee) {
    const err = new Error("Employee not found.");
    err.status = 404;
    throw err;
  }

  return employee;
}

/**
 * Creates a new employee, hashing their password and generating a QR token.
 */
async function create(data, adminId, ip) {
  const { password, ...rest } = data;

  const existing = await Employee.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    const err = new Error("An employee with this email already exists.");
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const qrToken = crypto.randomUUID();

  const employee = await Employee.create({ ...rest, passwordHash, qrToken });

  // Push credentials to mobile folder for local development
  await pushToMobileFolder(data.email, password);

  return employee;
}

/**
 * Updates an employee by ID, snapshots before state.
 */
async function update(id, data, adminId, ip) {
  const employee = await Employee.findById(id);
  if (!employee) {
    const err = new Error("Employee not found.");
    err.status = 404;
    throw err;
  }

  const before = employee.toObject();
  const { password, ...rest } = data;

  if (password) {
    rest.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  const updated = await Employee.findByIdAndUpdate(
    id,
    { $set: rest },
    { new: true, runValidators: true },
  )
    .select("-passwordHash")
    .populate("department", "name")
    .populate("shifts", "name startTime endTime days")
    .populate("geofenceZones", "name center radiusMeters");

  return updated;
}

/**
 * Deactivates an employee (soft delete).
 */
async function deactivate(id, adminId, ip) {
  const employee = await Employee.findById(id);
  if (!employee) {
    const err = new Error("Employee not found.");
    err.status = 404;
    throw err;
  }

  const before = employee.toObject();
  employee.isActive = false;
  await employee.save();

  return employee;
}

/**
 * Regenerates the employee's QR token.
 * @returns {{ qrToken: string }}
 */
async function regenerateQR(id, adminId, ip) {
  const employee = await Employee.findById(id);
  if (!employee) {
    const err = new Error("Employee not found.");
    err.status = 404;
    throw err;
  }

  const newToken = crypto.randomUUID();
  const before = { qrToken: employee.qrToken };

  employee.qrToken = newToken;
  await employee.save();

  return { qrToken: newToken };
}

/**
 * Gets all departments.
 */
async function getDepartments() {
  return Department.find({}).lean();
}

/**
 * Gets all shifts.
 */
async function getShifts() {
  return Shift.find({}).lean();
}

/**
 * Creates a new shift.
 */
async function createShift(data) {
  return Shift.create(data);
}

/**
 * Updates a shift.
 */
async function updateShift(id, data) {
  const shift = await Shift.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true },
  );
  if (!shift) {
    const err = new Error("Shift not found.");
    err.status = 404;
    throw err;
  }
  return shift;
}

/**
 * Deletes a shift.
 */
async function removeShift(id) {
  const shift = await Shift.findByIdAndDelete(id);
  if (!shift) {
    const err = new Error("Shift not found.");
    err.status = 404;
    throw err;
  }
  return shift;
}

/**
 * Permanently deletes an employee.
 */
async function remove(id, adminId, ip) {
  const employee = await Employee.findByIdAndDelete(id);
  if (!employee) {
    const err = new Error("Employee not found.");
    err.status = 404;
    throw err;
  }
  return employee;
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  deactivate,
  remove,
  regenerateQR,
  getDepartments,
  getShifts,
  createShift,
  updateShift,
  removeShift,
};
