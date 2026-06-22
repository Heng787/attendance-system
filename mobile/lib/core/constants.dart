// Feature: Core Constants
// Purpose: API endpoints and route names
// Depends on: None

// Use 10.0.2.2 for Android emulator (maps to host localhost).
// Use your machine's Wi-Fi LAN IP for a real physical device.
const String kBaseUrl = 'http://192.168.1.101:3000/api';
const String kAccessTokenKey = 'access_token';
const String kRefreshTokenKey = 'refresh_token';
const String kUserIdKey = 'user_id';
const String kUserRoleKey = 'user_role';

// Route names for GoRouter
const String kRouteLogin = 'login';
const String kRouteHome = 'home';
const String kRouteQRScan = 'qr-scan';
const String kRouteAttendance = 'attendance';
const String kRouteLeave = 'leave';
const String kRouteLeaveRequest = 'leave-request';
const String kRouteOvertime = 'overtime';
const String kRouteNotifications = 'notifications';
const String kRouteProfile = 'profile';
const String kRouteChangePassword = 'change-password';
