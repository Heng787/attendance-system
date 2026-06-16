// Feature: Notifications Screen
// Purpose: Screen to display a list of notifications
// Depends on: flutter/material.dart, flutter_riverpod, notification_provider.dart, shared/utils/date_utils.dart

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'notification_provider.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final notifications = ref.watch(notificationNotifierProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton(
            onPressed: () =>
                ref.read(notificationNotifierProvider.notifier).markAllRead(),
            child: const Text('Mark all read'),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: notifications.isEmpty
          ? const EmptyState(
              icon: Icons.notifications_none_outlined,
              message: 'No notifications',
              subMessage: 'When you receive alerts, they will appear here.',
            )
          : ListView.separated(
              itemCount: notifications.length,
              separatorBuilder: (context, index) => const Divider(height: 1),
              itemBuilder: (context, index) {
                final note = notifications[index];
                return Container(
                  color: note.isRead
                      ? Colors.transparent
                      : AppTheme.surfaceVariant.withOpacity(0.5),
                  child: ListTile(
                    leading: _buildIcon(note.type),
                    title: Text(
                      note.title,
                      style: TextStyle(
                        fontWeight: note.isRead
                            ? FontWeight.normal
                            : FontWeight.bold,
                        fontSize: 14,
                      ),
                    ),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 4),
                        Text(note.body, style: const TextStyle(fontSize: 13)),
                        const SizedBox(height: 6),
                        Text(
                          timeAgo(note.createdAt),
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppTheme.textSecondary,
                          ),
                        ),
                      ],
                    ),
                    isThreeLine: true,
                    onTap: () {
                      // Mark as read logic
                    },
                  ),
                );
              },
            ),
    );
  }

  Widget _buildIcon(String type) {
    IconData icon;
    Color color;

    switch (type.toLowerCase()) {
      case 'leave':
        icon = Icons.beach_access_outlined;
        color = AppTheme.primary;
        break;
      case 'attendance':
        icon = Icons.watch_later_outlined;
        color = AppTheme.lateColor;
        break;
      case 'geofence':
        icon = Icons.location_on_outlined;
        color = AppTheme.absentColor;
        break;
      default:
        icon = Icons.notifications_outlined;
        color = AppTheme.textSecondary;
    }

    return CircleAvatar(
      backgroundColor: color.withOpacity(0.1),
      child: Icon(icon, color: color, size: 20),
    );
  }
}
