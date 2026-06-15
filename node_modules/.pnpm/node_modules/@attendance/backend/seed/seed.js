/**
 * @file seed.js
 * @description Database seeder. Run with: node seed/seed.js
 * Seeds in order: GeofenceZone → Department → Shift → LeavePolicies →
 * Employees → fixes Department.managerId → LeaveBalances.
 * Clears all collections first, then logs all created IDs.
 * @depends mongoose, bcrypt, all models, config/db, config/env
 */

'use strict';

// Load env before importing models that require it
require('../src/config/env');

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { connectDB } = require('../src/config/db');

// Models
const Employee = require('../src/employees/employee.model');
const Department = require('../src/employees/department.model');
const Shift = require('../src/employees/shift.model');
const GeofenceZone = require('../src/geofence/geofenceZone.model');
const LeavePolicy = require('../src/leave/leavePolicy.model');
const LeaveBalance = require('../src/leave/leaveBalance.model');
const AttendanceLog = require('../src/attendance/attendanceLog.model');
const OvertimeRequest = require('../src/overtime/overtimeRequest.model');
const LeaveRequest = require('../src/leave/leaveRequest.model');
const AuditLog = require('../src/audit/auditLog.model');

const BCRYPT_ROUNDS = 12;
const CURRENT_YEAR = new Date().getFullYear();

async function hashPassword(plain) {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

async function seed() {
  await connectDB();

  console.log('\n🌱 Starting seed...\n');

  // ─── 1. Clear all collections ─────────────────────────────────────────────
  console.log('🗑  Clearing collections...');
  await Promise.all([
    Employee.deleteMany({}),
    Department.deleteMany({}),
    Shift.deleteMany({}),
    GeofenceZone.deleteMany({}),
    LeavePolicy.deleteMany({}),
    LeaveBalance.deleteMany({}),
    AttendanceLog.deleteMany({}),
    OvertimeRequest.deleteMany({}),
    LeaveRequest.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);
  console.log('   ✓ All collections cleared.\n');

  // ─── 2. Create GeofenceZone ────────────────────────────────────────────────
  console.log('📍 Creating GeofenceZone...');
  const geofenceZone = await GeofenceZone.create({
    name: 'HQ',
    siteName: 'Main Office',
    center: { lat: 11.5564, lng: 104.9282 }, // Phnom Penh
    radiusMeters: 100,
    isActive: true,
  });
  console.log(`   ✓ GeofenceZone: ${geofenceZone.name} (${geofenceZone._id})\n`);

  // ─── 3. Create Department (managerId set after employees are created) ───────
  console.log('🏢 Creating Department...');
  const department = await Department.create({
    name: 'Engineering',
    managerId: null,
  });
  console.log(`   ✓ Department: ${department.name} (${department._id})\n`);

  // ─── 4. Create Shift ───────────────────────────────────────────────────────
  console.log('🕐 Creating Shift...');
  const shift = await Shift.create({
    name: 'Standard',
    startTime: '08:00',
    endTime: '17:00',
    gracePeriodMinutes: 15,
    earlyOutMinutes: 15,
  });
  console.log(`   ✓ Shift: ${shift.name} (${shift._id})\n`);

  // ─── 5. Create Leave Policies ──────────────────────────────────────────────
  console.log('📋 Creating Leave Policies...');
  const [annualPolicy, personalPolicy, nonPersonalPolicy] = await Promise.all([
    LeavePolicy.create({
      type: 'ANNUAL',
      label: 'Annual Leave',
      daysPerYear: 18,
      daysPerMonth: null,
      requiresDocument: false,
      isPaid: true,
      carryOverCap: 5,
      accrualType: 'UPFRONT',
    }),
    LeavePolicy.create({
      type: 'PERSONAL',
      label: 'Personal Leave',
      daysPerYear: 10,
      daysPerMonth: 2,
      requiresDocument: true,
      isPaid: true,
      carryOverCap: 0,
      accrualType: 'MONTHLY',
    }),
    LeavePolicy.create({
      type: 'NON_PERSONAL',
      label: 'Non-Personal Leave',
      daysPerYear: 5,
      daysPerMonth: null,
      requiresDocument: false,
      isPaid: true,
      carryOverCap: 0,
      accrualType: 'UPFRONT',
    }),
  ]);
  console.log(`   ✓ ANNUAL policy     (${annualPolicy._id})`);
  console.log(`   ✓ PERSONAL policy   (${personalPolicy._id})`);
  console.log(`   ✓ NON_PERSONAL policy (${nonPersonalPolicy._id})\n`);

  // ─── 6. Create Employees ───────────────────────────────────────────────────
  console.log('👥 Creating Employees...');

  const adminHash = await hashPassword('Admin@1234');
  const crypto = require('crypto');

  const superAdmin = await Employee.create({
    name: 'Admin',
    email: 'admin@company.com',
    passwordHash: adminHash,
    role: 'SUPER_ADMIN',
    isActive: true,
    qrToken: crypto.randomUUID(),
  });

  console.log(`   ✓ SUPER_ADMIN: ${superAdmin.name} <${superAdmin.email}> (${superAdmin._id})\n`);

  // ─── 7. Summary ───────────────────────────────────────────────────────────
  console.log('═══════════════════════════════════════════');
  console.log('✅ SEED COMPLETE — Created IDs Summary');
  console.log('═══════════════════════════════════════════');
  console.log(`GeofenceZone   : ${geofenceZone._id}`);
  console.log(`Department     : ${department._id}`);
  console.log(`Shift          : ${shift._id}`);
  console.log(`Policy ANNUAL  : ${annualPolicy._id}`);
  console.log(`Policy PERSONAL: ${personalPolicy._id}`);
  console.log(`Policy NON_PER : ${nonPersonalPolicy._id}`);
  console.log(`Admin          : ${superAdmin._id}`);
  console.log('═══════════════════════════════════════════\n');

  // ─── 8. Disconnect ────────────────────────────────────────────────────────
  await mongoose.disconnect();
  console.log('🔌 Disconnected from MongoDB. Done!\n');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  mongoose.disconnect().finally(() => process.exit(1));
});
