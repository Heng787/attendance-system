const fs = require('fs');
const path = require('path');

const root = __dirname;

const files = {
  // Backend Package
  'backend/package.json': `{
  "name": "@attendance-system/backend",
  "version": "1.0.0",
  "main": "src/server.js",
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "seed": "node src/seed/seed.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.1.1",
    "dotenv": "^16.4.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "bcrypt": "^5.1.1",
    "zod": "^3.22.4",
    "@attendance-system/shared": "workspace:*"
  },
  "devDependencies": {
    "nodemon": "^3.0.3"
  }
}`,
  'backend/.env.example': `PORT=3000
MONGODB_URI=mongodb://localhost:27017/workforce-mgmt
JWT_SECRET=super_secret_jwt_key_here
FRONTEND_URL=http://localhost:5173`,
  'backend/src/config/env.js': `const dotenv = require('dotenv');\ndotenv.config();\nmodule.exports = { PORT: process.env.PORT || 3000, MONGODB_URI: process.env.MONGODB_URI, JWT_SECRET: process.env.JWT_SECRET };`,
  'backend/src/config/db.js': `const mongoose = require('mongoose');\nconst { MONGODB_URI } = require('./env');\nexports.connectDB = async () => { try { await mongoose.connect(MONGODB_URI); console.log('MongoDB Connected'); } catch(err) { console.error(err); process.exit(1); } };`,
  'backend/src/server.js': `const app = require('./app');\nconst { connectDB } = require('./config/db');\nconst { PORT } = require('./config/env');\nconnectDB().then(() => app.listen(PORT, () => console.log(\`Server running on port \${PORT}\`)));`,
  'backend/src/app.js': `const express = require('express');\nconst cors = require('cors');\nconst helmet = require('helmet');\nconst { errorHandler } = require('./middleware/errorHandler');\n\nconst app = express();\napp.use(cors());\napp.use(helmet());\napp.use(express.json());\n\n// Routes mount will go here\napp.use('/api/auth', require('./auth/auth.routes'));\napp.use('/api/employees', require('./employees/employee.routes'));\napp.use('/api/attendance', require('./attendance/attendance.routes'));\napp.use('/api/leave', require('./leave/leave.routes'));\napp.use('/api/overtime', require('./overtime/overtime.routes'));\napp.use('/api/geofence', require('./geofence/geofence.routes'));\napp.use('/api/reports', require('./reports/reports.routes'));\napp.use('/api/audit', require('./audit/audit.routes'));\n\napp.use(errorHandler);\nmodule.exports = app;`,
  
  // Middleware
  'backend/src/middleware/errorHandler.js': `exports.errorHandler = (err, req, res, next) => { console.error(err); res.status(err.status || 500).json({ success: false, message: err.message || 'Server Error' }); };`,
  'backend/src/middleware/auth.js': `const jwt = require('jsonwebtoken');\nconst { JWT_SECRET } = require('../config/env');\nexports.authenticate = (req, res, next) => { const token = req.headers.authorization?.split(' ')[1]; if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' }); try { req.user = jwt.verify(token, JWT_SECRET); next(); } catch (err) { res.status(401).json({ success: false, message: 'Invalid token' }); } };`,
  'backend/src/middleware/rbac.js': `exports.requireRole = (...roles) => { return (req, res, next) => { if (!roles.includes(req.user.role)) return res.status(403).json({ success: false, message: 'Forbidden' }); next(); }; };`,
  
  // Seed
  'backend/src/seed/seed.js': `const mongoose = require('mongoose');\nconst { connectDB } = require('../config/db');\nasync function seed() { await connectDB(); console.log('Seeding...'); process.exit(0); }\nseed();`,

  // Auth
  'backend/src/auth/auth.routes.js': `const express = require('express');\nconst router = express.Router();\nconst controller = require('./auth.controller');\nrouter.post('/login', controller.login);\nrouter.post('/refresh', controller.refresh);\nrouter.post('/logout', controller.logout);\nmodule.exports = router;`,
  'backend/src/auth/auth.controller.js': `const service = require('./auth.service');\nexports.login = async (req, res, next) => { try { const data = await service.login(req.body); res.json({ success: true, data }); } catch(err) { next(err); } };\nexports.refresh = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };\nexports.logout = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };`,
  'backend/src/auth/auth.service.js': `exports.login = async (body) => { return { token: 'mock-token' }; };`,

  // Employees
  'backend/src/employees/employee.model.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ name: String, email: String, passwordHash: String, phone: String, role: String, department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }, shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift' }, isActive: Boolean, qrToken: String, fcmToken: String }, { timestamps: true });\nmodule.exports = mongoose.model('Employee', schema);`,
  'backend/src/employees/employee.routes.js': `const express = require('express');\nconst router = express.Router();\nconst controller = require('./employee.controller');\nconst { authenticate } = require('../middleware/auth');\nconst { requireRole } = require('../middleware/rbac');\nrouter.use(authenticate, requireRole('SUPER_ADMIN', 'HR'));\nrouter.get('/', controller.getAll);\nrouter.post('/', controller.create);\nrouter.get('/:id', controller.getOne);\nrouter.put('/:id', controller.update);\nrouter.patch('/:id/deactivate', controller.deactivate);\nrouter.post('/:id/regenerate-qr', controller.regenerateQr);\nmodule.exports = router;`,
  'backend/src/employees/employee.controller.js': `const service = require('./employee.service');\nexports.getAll = async (req, res, next) => { try { res.json({ success: true, data: [] }); } catch(err) { next(err); } };\nexports.create = async (req, res, next) => { try { res.status(201).json({ success: true }); } catch(err) { next(err); } };\nexports.getOne = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };\nexports.update = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };\nexports.deactivate = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };\nexports.regenerateQr = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };`,
  'backend/src/employees/employee.service.js': `// Employee service logic`,

  // Attendance
  'backend/src/attendance/attendance.model.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }, date: Date, checkIn: { time: Date, lat: Number, lng: Number, method: String }, checkOut: { time: Date, lat: Number, lng: Number, method: String }, status: String, geofenceViolation: Boolean, overtimeMinutes: Number, note: String });\nmodule.exports = mongoose.model('AttendanceLog', schema);`,
  'backend/src/attendance/attendance.routes.js': `const express = require('express');\nconst router = express.Router();\nconst controller = require('./attendance.controller');\nrouter.post('/checkin', controller.checkin);\nrouter.post('/checkout', controller.checkout);\nrouter.get('/live', controller.live);\nrouter.get('/logs', controller.logs);\nrouter.patch('/:id/override', controller.override);\nmodule.exports = router;`,
  'backend/src/attendance/attendance.controller.js': `exports.checkin = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };\nexports.checkout = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };\nexports.live = async (req, res, next) => { try { res.json({ success: true, data: [] }); } catch(err) { next(err); } };\nexports.logs = async (req, res, next) => { try { res.json({ success: true, data: [] }); } catch(err) { next(err); } };\nexports.override = async (req, res, next) => { try { res.json({ success: true }); } catch(err) { next(err); } };`,
  'backend/src/attendance/attendance.service.js': `// Attendance service logic`,

  // Leave
  'backend/src/leave/leave.model.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }, type: String, startDate: Date, endDate: Date, totalDays: Number, reason: String, documentUrl: String, status: String, reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }, reviewNote: String }, { timestamps: true });\nmodule.exports = mongoose.model('LeaveRequest', schema);`,
  'backend/src/leave/leavePolicy.model.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ type: String, label: String, daysPerYear: Number, daysPerMonth: Number, requiresDocument: Boolean, isPaid: Boolean, carryOverCap: Number, accrualType: String });\nmodule.exports = mongoose.model('LeavePolicy', schema);`,
  'backend/src/leave/leave.routes.js': `const express = require('express');\nconst router = express.Router();\nrouter.get('/my', (req, res) => res.json({}));\nmodule.exports = router;`,
  'backend/src/leave/leave.controller.js': `// Leave controller`,
  'backend/src/leave/leave.service.js': `// Leave service logic`,

  // Overtime
  'backend/src/overtime/overtime.model.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ attendanceLogId: { type: mongoose.Schema.Types.ObjectId, ref: 'AttendanceLog' }, employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }, overtimeMinutes: Number, status: String, reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }, createdAt: Date });\nmodule.exports = mongoose.model('OvertimeRequest', schema);`,
  'backend/src/overtime/overtime.routes.js': `const express = require('express');\nconst router = express.Router();\nmodule.exports = router;`,
  'backend/src/overtime/overtime.controller.js': `// Overtime controller`,
  'backend/src/overtime/overtime.service.js': `// Overtime service`,

  // Geofence
  'backend/src/geofence/geofence.model.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ name: String, siteName: String, center: { lat: Number, lng: Number }, radiusMeters: Number, isActive: Boolean });\nmodule.exports = mongoose.model('GeofenceZone', schema);`,
  'backend/src/geofence/geofence.routes.js': `const express = require('express');\nconst router = express.Router();\nmodule.exports = router;`,
  'backend/src/geofence/geofence.controller.js': `// Geofence controller`,
  'backend/src/geofence/geofence.service.js': `// Geofence service`,

  // Reports
  'backend/src/reports/reports.routes.js': `const express = require('express');\nconst router = express.Router();\nmodule.exports = router;`,
  'backend/src/reports/reports.controller.js': `// Reports controller`,

  // Audit
  'backend/src/audit/auditLog.model.js': `const mongoose = require('mongoose');\nconst schema = new mongoose.Schema({ adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }, action: String, targetCollection: String, targetId: mongoose.Schema.Types.ObjectId, before: mongoose.Schema.Types.Mixed, after: mongoose.Schema.Types.Mixed, ip: String, createdAt: Date });\nmodule.exports = mongoose.model('AuditLog', schema);`,
  'backend/src/audit/audit.routes.js': `const express = require('express');\nconst router = express.Router();\nmodule.exports = router;`,
  'backend/src/audit/audit.service.js': `// Audit service`,

  // Notifications
  'backend/src/notifications/notification.service.js': `// FCM stubs`,

  // Admin Setup
  'admin/package.json': `{
  "name": "@attendance-system/admin",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.15",
    "vue-router": "^4.2.5",
    "pinia": "^2.1.7",
    "axios": "^1.6.7",
    "tailwindcss": "^3.4.1"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.3",
    "vite": "^5.0.12"
  }
}`,
  'admin/vite.config.js': `import { defineConfig } from 'vite';\nimport vue from '@vitejs/plugin-vue';\nexport default defineConfig({ plugins: [vue()] });`,
  'admin/src/main.js': `import { createApp } from 'vue';\nimport { createPinia } from 'pinia';\nimport router from './router';\nimport App from './App.vue';\nconst app = createApp(App);\napp.use(createPinia());\napp.use(router);\napp.mount('#app');`,
  'admin/src/App.vue': `<template><router-view /></template>`,
  'admin/src/router/index.js': `import { createRouter, createWebHistory } from 'vue-router';\nconst router = createRouter({ history: createWebHistory(), routes: [{ path: '/', component: () => import('../layouts/AdminLayout.vue') }] });\nexport default router;`,
  'admin/src/stores/auth.js': `import { defineStore } from 'pinia';\nexport const useAuthStore = defineStore('auth', { state: () => ({ user: null }) });`,
  'admin/src/stores/employees.js': `import { defineStore } from 'pinia';\nexport const useEmployeesStore = defineStore('employees', { state: () => ({ employees: [] }) });`,
  'admin/src/stores/attendance.js': `import { defineStore } from 'pinia';\nexport const useAttendanceStore = defineStore('attendance', { state: () => ({ logs: [] }) });`,
  'admin/src/stores/leave.js': `import { defineStore } from 'pinia';\nexport const useLeaveStore = defineStore('leave', { state: () => ({ requests: [] }) });`,
  'admin/src/stores/reports.js': `import { defineStore } from 'pinia';\nexport const useReportsStore = defineStore('reports', { state: () => ({ data: [] }) });`,
  'admin/src/api/client.js': `import axios from 'axios';\nconst client = axios.create({ baseURL: '/api' });\nexport default client;`,
  'admin/src/layouts/AdminLayout.vue': `<template><div>Layout</div></template>`,
  'admin/src/components/Sidebar.vue': `<template><div>Sidebar</div></template>`,
  'admin/src/components/StatCard.vue': `<template><div>StatCard</div></template>`,
  'admin/src/components/DataTable.vue': `<template><div>DataTable</div></template>`,
  'admin/src/components/StatusBadge.vue': `<template><div>StatusBadge</div></template>`,
  'admin/src/components/ConfirmModal.vue': `<template><div>ConfirmModal</div></template>`,
  'admin/src/pages/auth/Login.vue': `<template><div>Login</div></template>`,
  'admin/src/pages/dashboard/Dashboard.vue': `<template><div>Dashboard</div></template>`,
  'admin/src/pages/employees/EmployeeList.vue': `<template><div>EmployeeList</div></template>`,
  'admin/src/pages/employees/EmployeeForm.vue': `<template><div>EmployeeForm</div></template>`,
  'admin/src/pages/attendance/LiveView.vue': `<template><div>LiveView</div></template>`,
  'admin/src/pages/attendance/DailyScanLog.vue': `<template><div>DailyScanLog</div></template>`,
  'admin/src/pages/attendance/Overtime.vue': `<template><div>Overtime</div></template>`,
  'admin/src/pages/leave/LeaveRequests.vue': `<template><div>LeaveRequests</div></template>`,
  'admin/src/pages/leave/LeaveBalances.vue': `<template><div>LeaveBalances</div></template>`,
  'admin/src/pages/leave/LeavePolicy.vue': `<template><div>LeavePolicy</div></template>`,
  'admin/src/pages/reports/PunctualityReport.vue': `<template><div>PunctualityReport</div></template>`,
  'admin/src/pages/reports/OvertimeReport.vue': `<template><div>OvertimeReport</div></template>`,
  'admin/src/pages/reports/LeaveReport.vue': `<template><div>LeaveReport</div></template>`,
  'admin/src/pages/audit/AuditLog.vue': `<template><div>AuditLog</div></template>`,
  'admin/src/pages/geofence/GeofenceZones.vue': `<template><div>GeofenceZones</div></template>`,
  'admin/src/pages/settings/AdminAccounts.vue': `<template><div>AdminAccounts</div></template>`,
  'admin/src/pages/settings/QRManagement.vue': `<template><div>QRManagement</div></template>`,
  'admin/src/pages/settings/Notifications.vue': `<template><div>Notifications</div></template>`,

  // Mobile Setup
  'mobile/pubspec.yaml': `name: attendance_system_mobile\ndescription: A new Flutter project.\nversion: 1.0.0+1\nenvironment:\n  sdk: '>=3.0.0 <4.0.0'\ndependencies:\n  flutter:\n    sdk: flutter\n  dio: ^5.4.0\n  flutter_secure_storage: ^9.0.0\n  flutter_riverpod: ^2.4.9\n  geolocator: ^10.1.0\n  mobile_scanner: ^3.5.5\n  google_fonts: ^6.1.0\n`,
  'mobile/lib/main.dart': `import 'package:flutter/material.dart';\nvoid main() { runApp(MyApp()); }\nclass MyApp extends StatelessWidget { @override Widget build(BuildContext context) { return MaterialApp(home: Scaffold(body: Center(child: Text('Mobile App')))); } }`,
  'mobile/lib/core/constants.dart': `class Constants { static const String apiUrl = 'http://localhost:3000/api'; }`,
  'mobile/lib/core/api_client.dart': `// Dio wrapper`,
  'mobile/lib/core/local_storage.dart': `// Secure storage wrapper`,
  'mobile/lib/features/auth/auth_service.dart': `// Auth service`,
  'mobile/lib/features/auth/login_screen.dart': `// Login screen`,
  'mobile/lib/features/checkin/checkin_service.dart': `// Checkin service`,
  'mobile/lib/features/checkin/checkin_screen.dart': `import 'package:flutter/material.dart';\nclass CheckinScreen extends StatelessWidget { @override Widget build(BuildContext context) { return Scaffold(appBar: AppBar(title: Text('Check In')), body: Center(child: ElevatedButton(onPressed: () {}, child: Text('TAP TO CHECK IN')))); } }`,
  'mobile/lib/features/checkin/qr_scan_screen.dart': `import 'package:flutter/material.dart';\nclass QrScanScreen extends StatelessWidget { @override Widget build(BuildContext context) { return Scaffold(appBar: AppBar(title: Text('Scan QR'))); } }`,
  'mobile/lib/features/leave/leave_service.dart': `// Leave service`,
  'mobile/lib/features/leave/leave_list_screen.dart': `// Leave list`,
  'mobile/lib/features/leave/leave_request_screen.dart': `// Leave request`,
  'mobile/lib/features/profile/profile_screen.dart': `// Profile`,
  'mobile/lib/shared/widgets/primary_button.dart': `// Primary button`,
  'mobile/lib/shared/widgets/status_chip.dart': `// Status chip`,
  'mobile/lib/shared/theme.dart': `// Theme config`,
};

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(root, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}

console.log('Scaffolding complete!');
