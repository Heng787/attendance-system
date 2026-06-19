/**
 * @file seed.js
 * @description Database seeding engine.
 * Populates default departments, shifts, geofences, leave policies, admin credentials,
 * and generates realistic dummy logs for attendance and requests.
 */

"use strict";

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { connectDB } = require("../config/db");

// Import models
const Employee = require("../employees/employee.model");
const Department = require("../employees/department.model");
const Shift = require("../employees/shift.model");
const GeofenceZone = require("../geofence/geofenceZone.model");
const LeavePolicy = require("../leave/leavePolicy.model");
const LeaveBalance = require("../leave/leaveBalance.model");
const AttendanceLog = require("../attendance/attendanceLog.model");
const OvertimeRequest = require("../overtime/overtimeRequest.model");
const LeaveRequest = require("../leave/leaveRequest.model");
const AuditLog = require("../audit/auditLog.model");

const ROLES = require("@attendance/shared/constants/roles");
const ATTENDANCE_STATUS = require("@attendance/shared/constants/attendanceStatus");
const LEAVE_TYPES = require("@attendance/shared/constants/leaveTypes");

const BCRYPT_ROUNDS = 10; // slightly lower rounds for seed performance

async function seed() {
  try {
    await connectDB();
    console.log("Connected to MongoDB. Beginning seed...");

    // 1. Clear Existing Database Collections
    console.log("Cleaning up existing database collections...");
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
    console.log("Clean completed.");

    // 2. Create Default Shifts
    console.log("Seeding work shifts...");
    const morningShift = await Shift.create({
      name: "Morning Shift",
      startTime: "09:00",
      endTime: "18:00",
      gracePeriodMinutes: 15,
      earlyOutMinutes: 15,
    });

    const eveningShift = await Shift.create({
      name: "Evening Shift",
      startTime: "14:00",
      endTime: "22:00",
      gracePeriodMinutes: 15,
      earlyOutMinutes: 15,
    });

    const nightShift = await Shift.create({
      name: "Night Shift",
      startTime: "22:00",
      endTime: "06:00",
      gracePeriodMinutes: 15,
      earlyOutMinutes: 15,
    });
    console.log("Shifts seeded.");

    // 3. Create Default Departments (Init managerId as null)
    console.log("Seeding departments...");
    const engDept = await Department.create({
      name: "Engineering",
      managerId: null,
    });
    const hrDept = await Department.create({
      name: "Human Resources",
      managerId: null,
    });
    const opsDept = await Department.create({
      name: "Operations",
      managerId: null,
    });
    const finDept = await Department.create({
      name: "Finance",
      managerId: null,
    });
    console.log("Departments seeded.");

    // 4. Create Default Geofence Zone
    console.log("Seeding geofences...");
    const hqGeofence = await GeofenceZone.create({
      name: "HQ Office Zone",
      siteName: "Phnom Penh Office",
      center: { lat: 11.5564, lng: 104.9282 },
      radiusMeters: 150,
      isActive: true,
    });
    console.log("Geofence zones seeded.");

    // 5. Create Default Leave Policies
    console.log("Seeding leave policies...");
    const annualPolicy = await LeavePolicy.create({
      type: LEAVE_TYPES.ANNUAL,
      label: "Annual Leave",
      daysPerYear: 18,
      daysPerMonth: 1.5,
      requiresDocument: false,
      isPaid: true,
      carryOverCap: 5,
      accrualType: "UPFRONT",
    });

    const sickPolicy = await LeavePolicy.create({
      type: LEAVE_TYPES.SICK,
      label: "Sick Leave",
      daysPerYear: 12,
      daysPerMonth: 1.0,
      requiresDocument: true,
      isPaid: true,
      carryOverCap: 0,
      accrualType: "UPFRONT",
    });

    const unpaidPolicy = await LeavePolicy.create({
      type: LEAVE_TYPES.UNPAID,
      label: "Unpaid Leave",
      daysPerYear: 30,
      daysPerMonth: 0,
      requiresDocument: false,
      isPaid: false,
      carryOverCap: 0,
      accrualType: "UPFRONT",
    });
    console.log("Leave policies seeded.");

    // 6. Create Seed Users / Accounts
    console.log("Seeding accounts...");
    const hashedAdminPassword = await bcrypt.hash("Admin@1234", BCRYPT_ROUNDS);
    const hashedEmployeePassword = await bcrypt.hash(
      "Employee@1234",
      BCRYPT_ROUNDS,
    );

    // Create Admin
    const superAdmin = await Employee.create({
      name: "Super Admin",
      email: "admin@company.com",
      passwordHash: hashedAdminPassword,
      phone: "+855 12 345 678",
      role: ROLES.SUPER_ADMIN,
      department: hrDept._id,
      shifts: [morningShift._id],
      isActive: true,
      qrToken: crypto.randomUUID(),
    });

    // Create HR Manager
    const hrManager = await Employee.create({
      name: "Sophia HR Manager",
      email: "hr@company.com",
      passwordHash: hashedAdminPassword,
      phone: "+855 12 345 679",
      role: ROLES.HR,
      department: hrDept._id,
      shifts: [morningShift._id],
      isActive: true,
      qrToken: crypto.randomUUID(),
    });

    // Create Engineering Manager
    const engManager = await Employee.create({
      name: "David Eng Manager",
      email: "manager@company.com",
      passwordHash: hashedAdminPassword,
      phone: "+855 12 345 680",
      role: ROLES.MANAGER,
      department: engDept._id,
      shifts: [morningShift._id],
      isActive: true,
      qrToken: crypto.randomUUID(),
    });

    // Create Regular Employees
    const johnDoe = await Employee.create({
      name: "John Doe",
      email: "employee@company.com",
      passwordHash: hashedEmployeePassword,
      phone: "+855 88 123 4567",
      role: ROLES.EMPLOYEE,
      department: engDept._id,
      shifts: [morningShift._id],
      isActive: true,
      qrToken: crypto.randomUUID(),
    });

    const aliceSmith = await Employee.create({
      name: "Alice Smith",
      email: "alice@company.com",
      passwordHash: hashedEmployeePassword,
      phone: "+855 88 123 4568",
      role: ROLES.EMPLOYEE,
      department: engDept._id,
      shifts: [morningShift._id],
      isActive: true,
      qrToken: crypto.randomUUID(),
    });

    const bobJohnson = await Employee.create({
      name: "Bob Johnson",
      email: "bob@company.com",
      passwordHash: hashedEmployeePassword,
      phone: "+855 88 123 4569",
      role: ROLES.EMPLOYEE,
      department: opsDept._id,
      shifts: [eveningShift._id],
      isActive: true,
      qrToken: crypto.randomUUID(),
    });

    const inactiveStaff = await Employee.create({
      name: "Charlie Miller",
      email: "charlie@company.com",
      passwordHash: hashedEmployeePassword,
      phone: "+855 88 123 4570",
      role: ROLES.EMPLOYEE,
      department: finDept._id,
      shifts: [nightShift._id],
      isActive: false,
      qrToken: crypto.randomUUID(),
    });
    console.log("Accounts seeded.");

    // 7. Bind Managers to Departments
    console.log("Assigning managers to departments...");
    engDept.managerId = engManager._id;
    await engDept.save();
    hrDept.managerId = hrManager._id;
    await hrDept.save();
    console.log("Managers bound.");

    // 8. Create Leave Balances
    console.log("Seeding leave balances...");
    const currentYear = new Date().getFullYear();
    const activeStaffList = [
      superAdmin,
      hrManager,
      engManager,
      johnDoe,
      aliceSmith,
      bobJohnson,
    ];

    for (const emp of activeStaffList) {
      await LeaveBalance.create({
        employeeId: emp._id,
        year: currentYear,
        type: LEAVE_TYPES.ANNUAL,
        allocated: 18,
        used: 2,
      });

      await LeaveBalance.create({
        employeeId: emp._id,
        year: currentYear,
        type: LEAVE_TYPES.SICK,
        allocated: 12,
        used: 1,
      });

      await LeaveBalance.create({
        employeeId: emp._id,
        year: currentYear,
        type: LEAVE_TYPES.UNPAID,
        allocated: 30,
        used: 0,
      });
    }
    console.log("Leave balances populated.");

    // 9. Seed Dummy Attendance Logs for Dashboards (last 10 days)
    console.log("Generating dummy logs...");
    const todayMidnight = new Date();
    todayMidnight.setUTCHours(0, 0, 0, 0);

    const logPromises = [];
    const statusValues = Object.values(ATTENDANCE_STATUS);

    for (let i = 10; i >= 0; i--) {
      const logDate = new Date(todayMidnight);
      logDate.setUTCDate(logDate.getUTCDate() - i);

      // Skip weekends (optional, but keep it simple)
      const dayOfWeek = logDate.getUTCDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;

      // Seed logs for John Doe
      const checkInTime = new Date(logDate);
      // Let's make John on time mostly, sometimes late
      const isLateJohn = i % 4 === 0;
      checkInTime.setUTCHours(isLateJohn ? 9 : 8, isLateJohn ? 30 : 50, 0); // Morning shift is 9:00

      const checkOutTime = new Date(logDate);
      checkOutTime.setUTCHours(18, 5, 0);

      logPromises.push(
        AttendanceLog.create({
          employeeId: johnDoe._id,
          date: logDate,
          checkIn: {
            time: checkInTime,
            lat: 11.5564 + (Math.random() - 0.5) * 0.0002,
            lng: 104.9282 + (Math.random() - 0.5) * 0.0002,
            method: "QR",
          },
          checkOut: {
            time: checkOutTime,
            lat: 11.5564 + (Math.random() - 0.5) * 0.0002,
            lng: 104.9282 + (Math.random() - 0.5) * 0.0002,
            method: "QR",
          },
          status: isLateJohn
            ? ATTENDANCE_STATUS.LATE
            : ATTENDANCE_STATUS.ON_TIME,
          geofenceViolation: false,
          overtimeMinutes: isLateJohn ? 0 : 5,
        }),
      );

      // Seed logs for Alice Smith
      const checkInTimeAlice = new Date(logDate);
      const isAbsentAlice = i === 3;
      if (isAbsentAlice) {
        logPromises.push(
          AttendanceLog.create({
            employeeId: aliceSmith._id,
            date: logDate,
            status: ATTENDANCE_STATUS.ABSENT,
          }),
        );
      } else {
        const isLateAlice = i % 5 === 0;
        checkInTimeAlice.setUTCHours(
          isLateAlice ? 9 : 8,
          isLateAlice ? 20 : 45,
          0,
        );

        const checkOutTimeAlice = new Date(logDate);
        const isEarlyAlice = i === 7;
        checkOutTimeAlice.setUTCHours(
          isEarlyAlice ? 17 : 18,
          isEarlyAlice ? 30 : 15,
          0,
        ); // End is 18:00

        logPromises.push(
          AttendanceLog.create({
            employeeId: aliceSmith._id,
            date: logDate,
            checkIn: {
              time: checkInTimeAlice,
              lat: 11.5564 + (Math.random() - 0.5) * 0.0001,
              lng: 104.9282 + (Math.random() - 0.5) * 0.0001,
              method: "QR",
            },
            checkOut: {
              time: checkOutTimeAlice,
              lat: 11.5564 + (Math.random() - 0.5) * 0.0001,
              lng: 104.9282 + (Math.random() - 0.5) * 0.0001,
              method: "QR",
            },
            status: isLateAlice
              ? ATTENDANCE_STATUS.LATE
              : isEarlyAlice
                ? ATTENDANCE_STATUS.EARLY_OUT
                : ATTENDANCE_STATUS.ON_TIME,
            geofenceViolation: false,
            overtimeMinutes: isEarlyAlice ? 0 : 15,
          }),
        );
      }

      // Seed logs for Bob Johnson
      const checkInTimeBob = new Date(logDate);
      const isGeofenceViolationBob = i % 3 === 0;
      checkInTimeBob.setUTCHours(13, 50, 0); // Shift start: 14:00

      const checkOutTimeBob = new Date(logDate);
      checkOutTimeBob.setUTCHours(22, 10, 0); // Shift end: 22:00

      logPromises.push(
        AttendanceLog.create({
          employeeId: bobJohnson._id,
          date: logDate,
          checkIn: {
            time: checkInTimeBob,
            lat: isGeofenceViolationBob ? 12.1123 : 11.5564, // far away if violation
            lng: isGeofenceViolationBob ? 104.1234 : 104.9282,
            method: "MOBILE",
          },
          checkOut: {
            time: checkOutTimeBob,
            lat: 11.5564,
            lng: 104.9282,
            method: "MOBILE",
          },
          status: ATTENDANCE_STATUS.ON_TIME,
          geofenceViolation: isGeofenceViolationBob,
          overtimeMinutes: 10,
        }),
      );
    }

    const createdLogs = await Promise.all(logPromises);
    console.log(
      `Successfully generated ${createdLogs.length} attendance records.`,
    );

    // 10. Seed Leave Requests
    console.log("Seeding leave requests...");
    await LeaveRequest.create({
      employeeId: johnDoe._id,
      type: LEAVE_TYPES.ANNUAL,
      startDate: new Date(todayMidnight.getTime() - 20 * 24 * 60 * 60 * 1000),
      endDate: new Date(todayMidnight.getTime() - 19 * 24 * 60 * 60 * 1000),
      totalDays: 2,
      reason: "Family visit trip",
      status: "APPROVED",
      reviewedBy: hrManager._id,
      reviewNote: "Enjoy your trip!",
    });

    await LeaveRequest.create({
      employeeId: aliceSmith._id,
      type: LEAVE_TYPES.SICK,
      startDate: new Date(todayMidnight.getTime() - 5 * 24 * 60 * 60 * 1000),
      endDate: new Date(todayMidnight.getTime() - 5 * 24 * 60 * 60 * 1000),
      totalDays: 1,
      reason: "Fever and medical checkup",
      status: "APPROVED",
      reviewedBy: hrManager._id,
      reviewNote: "Approved. Get well soon.",
    });

    await LeaveRequest.create({
      employeeId: bobJohnson._id,
      type: LEAVE_TYPES.ANNUAL,
      startDate: new Date(todayMidnight.getTime() + 5 * 24 * 60 * 60 * 1000),
      endDate: new Date(todayMidnight.getTime() + 7 * 24 * 60 * 60 * 1000),
      totalDays: 3,
      reason: "Personal affairs",
      status: "PENDING",
    });
    console.log("Leave requests seeded.");

    // 11. Seed Overtime Requests
    console.log("Seeding overtime requests...");
    const otLog1 = createdLogs.find(
      (l) =>
        l.employeeId.toString() === johnDoe._id.toString() &&
        l.overtimeMinutes > 0,
    );
    if (otLog1) {
      await OvertimeRequest.create({
        attendanceLogId: otLog1._id,
        employeeId: johnDoe._id,
        overtimeMinutes: otLog1.overtimeMinutes,
        status: "APPROVED",
        reviewedBy: engManager._id,
        createdAt: otLog1.date,
      });
    }

    const otLog2 = createdLogs.find(
      (l) =>
        l.employeeId.toString() === aliceSmith._id.toString() &&
        l.overtimeMinutes > 0,
    );
    if (otLog2) {
      await OvertimeRequest.create({
        attendanceLogId: otLog2._id,
        employeeId: aliceSmith._id,
        overtimeMinutes: otLog2.overtimeMinutes,
        status: "PENDING",
        createdAt: otLog2.date,
      });
    }
    console.log("Overtime requests seeded.");

    // 12. Create Audit Logs
    console.log("Seeding audit logs...");
    await AuditLog.create({
      adminId: superAdmin._id,
      action: "SYSTEM_INITIALIZED",
      targetCollection: "system",
      createdAt: new Date(),
      ip: "127.0.0.1",
    });
    console.log("Audit logs seeded.");

    console.log("🎉 Seeding successfully completed!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed with error:", err);
    process.exit(1);
  }
}

seed();
