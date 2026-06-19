// Feature: Notification Service
// Purpose: In-app notification management (FCM removed)
// Depends on: core/api_client.dart, models/models.dart

import 'package:flutter/foundation.dart';
import '../../core/api_client.dart';
import '../../models/models.dart';

class NotificationService {
  final List<AppNotification> _notifications = [];

  List<AppNotification> get notifications => List.unmodifiable(_notifications);
  int get unreadCount => _notifications.where((n) => !n.isRead).length;

  Future<void> initNotifications(String userId) async {
    // FCM initialization removed.
    // In a real app without FCM, you might use WebSockets or polling for live updates.
    debugPrint('Notification service initialized for user: $userId');
  }

  void _addNotification(AppNotification notification) {
    _notifications.insert(0, notification);
  }

  void markAllRead() {
    // Logic to mark as read
  }
}

final notificationService = NotificationService();
