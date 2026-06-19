// Feature: Profile Screen
// Purpose: User profile view and app settings menu
// Depends on: flutter/material.dart, flutter_riverpod, profile_provider.dart, auth/auth_provider.dart

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'profile_provider.dart';
import '../auth/auth_provider.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final profileAsync = ref.watch(profileNotifierProvider);

    return Scaffold(
      body: profileAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('Error: $err')),
        data: (employee) => SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              // Header Card
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    children: [
                      CircleAvatar(
                        radius: 40,
                        backgroundColor: AppTheme.primary.withOpacity(0.1),
                        child: Text(
                          employee.name.substring(0, 1).toUpperCase(),
                          style: const TextStyle(
                            fontSize: 32,
                            fontWeight: FontWeight.bold,
                            color: AppTheme.primary,
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      Text(
                        employee.name,
                        style: const TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        employee.email,
                        style: const TextStyle(color: AppTheme.textSecondary),
                      ),
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppTheme.primary.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          employee.role.toUpperCase(),
                          style: const TextStyle(
                            color: AppTheme.primary,
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Info Section
              _buildSectionTitle('Employment Info'),
              Card(
                child: Column(
                  children: [
                    _buildInfoTile(
                      Icons.business_outlined,
                      'Department',
                      employee.departmentName ?? 'None',
                    ),
                    const Divider(height: 1),
                    _buildInfoTile(
                      Icons.schedule_outlined,
                      'Shifts',
                      employee.shifts.isEmpty
                          ? 'None'
                          : employee.shifts
                              .map((s) =>
                                  '${s.name} (${s.startTime} - ${s.endTime})')
                              .join('\n'),
                    ),
                    const Divider(height: 1),
                    _buildInfoTile(
                      Icons.calendar_today_outlined,
                      'Employee Since',
                      formatDate(employee.createdAt),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // Menu
              _buildSectionTitle('Settings & Account'),
              Card(
                child: Column(
                  children: [
                    _buildMenuTile(
                      context,
                      Icons.more_time_outlined,
                      'My Overtime',
                      () => context.push('/profile/overtime'),
                    ),
                    const Divider(height: 1),
                    _buildMenuTile(
                      context,
                      Icons.notifications_none_outlined,
                      'Notifications',
                      () => context.push('/notifications'),
                    ),
                    const Divider(height: 1),
                    _buildMenuTile(
                      context,
                      Icons.lock_outline,
                      'Change Password',
                      () => context.push('/profile/change-password'),
                    ),
                    const Divider(height: 1),
                    ListTile(
                      leading: const Icon(
                        Icons.logout,
                        color: AppTheme.absentColor,
                      ),
                      title: const Text(
                        'Logout',
                        style: TextStyle(color: AppTheme.absentColor),
                      ),
                      onTap: () => _showLogoutDialog(context, ref),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 40),
              const Text(
                'App Version 1.0.0',
                style: TextStyle(color: AppTheme.textSecondary, fontSize: 12),
              ),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Align(
      alignment: Alignment.centerLeft,
      child: Padding(
        padding: const EdgeInsets.only(left: 4, bottom: 8),
        child: Text(
          title,
          style: const TextStyle(
            color: AppTheme.textSecondary,
            fontWeight: FontWeight.bold,
            fontSize: 13,
          ),
        ),
      ),
    );
  }

  Widget _buildInfoTile(IconData icon, String label, String value) {
    return ListTile(
      leading: Icon(icon, size: 20, color: AppTheme.primary),
      title: Text(
        label,
        style: const TextStyle(fontSize: 12, color: AppTheme.textSecondary),
      ),
      subtitle: Text(
        value,
        style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
      ),
      dense: true,
    );
  }

  Widget _buildMenuTile(
    BuildContext context,
    IconData icon,
    String title,
    VoidCallback onTap,
  ) {
    return ListTile(
      leading: Icon(icon, size: 20),
      title: Text(title, style: const TextStyle(fontSize: 14)),
      trailing: const Icon(Icons.chevron_right, size: 20),
      onTap: onTap,
    );
  }

  void _showLogoutDialog(BuildContext context, WidgetRef ref) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Logout'),
        content: const Text('Are you sure you want to log out?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              ref.read(authNotifierProvider.notifier).logout();
            },
            child: const Text(
              'Logout',
              style: TextStyle(color: AppTheme.absentColor),
            ),
          ),
        ],
      ),
    );
  }
}
