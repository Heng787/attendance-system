/**
 * @file app.js
 * @description Express application setup.
 * Configures middleware (cors, helmet, json parsing) and mounts all routes.
 * The errorHandler must be registered last.
 * @depends express, cors, helmet, all route modules, middleware/errorHandler
 */

'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { errorHandler } = require('./middleware/errorHandler');
const { authenticate } = require('./middleware/auth');

// Route modules
const authRouter = require('./auth/auth.routes');
const employeeRouter = require('./employees/employee.routes');
const attendanceRouter = require('./attendance/attendance.routes');
const leaveRouter = require('./leave/leave.routes');
const overtimeRouter = require('./overtime/overtime.routes');
const geofenceRouter = require('./geofence/geofence.routes');
const reportsRouter = require('./reports/reports.routes');
const auditRouter = require('./audit/audit.routes');

const app = express();

// ─── Security & Parsing Middleware ───────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running.' });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
// Auth routes are public — no authenticate middleware
app.use('/api/auth', authRouter);

// All routes below require a valid JWT
app.use('/api/employees', authenticate, employeeRouter);
app.use('/api/attendance', authenticate, attendanceRouter);
app.use('/api/leave', authenticate, leaveRouter);
app.use('/api/overtime', authenticate, overtimeRouter);
app.use('/api/geofence', authenticate, geofenceRouter);
app.use('/api/reports', authenticate, reportsRouter);
app.use('/api/audit', authenticate, auditRouter);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` });
});

// ─── Global Error Handler (must be last) ─────────────────────────────────────
app.use(errorHandler);

module.exports = app;