// Feature: App Router
// Purpose: GoRouter configuration for the application
// Depends on: go_router, flutter/material.dart, core/constants.dart, core/local_storage.dart
import 'package:attendance_mobile/core/constants.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../core/local_storage.dart';
import 'main_shell.dart';

// Import screens (will be created in next phases)
import '../features/auth/login_screen.dart';
import '../features/home/home_screen.dart';
import '../features/attendance/attendance_screen.dart';
import '../features/leave/leave_screen.dart';
import '../features/leave/leave_request_screen.dart';
import '../features/profile/profile_screen.dart';
import '../features/profile/change_password_screen.dart';
import '../features/overtime/overtime_screen.dart';
import '../features/notifications/notifications_screen.dart';
import '../features/qr/qr_scan_screen.dart';

final GlobalKey<NavigatorState> _rootNavigatorKey = GlobalKey<NavigatorState>();
final GlobalKey<NavigatorState> _shellNavigatorKey =
    GlobalKey<NavigatorState>();

final appRouter = GoRouter(
  initialLocation: '/home',
  navigatorKey: _rootNavigatorKey,
  redirect: (context, state) async {
    final token = await LocalStorage.getAccessToken();
    final loggingIn = state.matchedLocation == '/login';

    if (token == null) {
      return loggingIn ? null : '/login';
    }

    if (loggingIn) {
      return '/home';
    }

    return null;
  },
  routes: [
    GoRoute(
      path: '/login',
      name: kRouteLogin,
      builder: (context, state) => const LoginScreen(),
    ),
    ShellRoute(
      navigatorKey: _shellNavigatorKey,
      builder: (context, state, child) => MainShell(child: child),
      routes: [
        GoRoute(
          path: '/home',
          name: kRouteHome,
          builder: (context, state) => const HomeScreen(),
          routes: [
            GoRoute(
              path: 'qr-scan',
              name: kRouteQRScan,
              parentNavigatorKey: _rootNavigatorKey,
              builder: (context, state) => const QRScanScreen(),
            ),
          ],
        ),
        GoRoute(
          path: '/attendance',
          name: kRouteAttendance,
          builder: (context, state) => const AttendanceScreen(),
        ),
        GoRoute(
          path: '/leave',
          name: kRouteLeave,
          builder: (context, state) => const LeaveScreen(),
          routes: [
            GoRoute(
              path: 'request',
              name: kRouteLeaveRequest,
              parentNavigatorKey: _rootNavigatorKey,
              builder: (context, state) => const LeaveRequestScreen(),
            ),
          ],
        ),
        GoRoute(
          path: '/profile',
          name: kRouteProfile,
          builder: (context, state) => const ProfileScreen(),
          routes: [
            GoRoute(
              path: 'change-password',
              name: kRouteChangePassword,
              parentNavigatorKey: _rootNavigatorKey,
              builder: (context, state) => const ChangePasswordScreen(),
            ),
            GoRoute(
              path: 'overtime',
              name: kRouteOvertime,
              parentNavigatorKey: _rootNavigatorKey,
              builder: (context, state) => const OvertimeScreen(),
            ),
          ],
        ),
      ],
    ),
    GoRoute(
      path: '/notifications',
      name: kRouteNotifications,
      parentNavigatorKey: _rootNavigatorKey,
      builder: (context, state) => const NotificationsScreen(),
    ),
  ],
);
