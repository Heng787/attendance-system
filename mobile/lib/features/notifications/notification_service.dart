// Feature: Notification Service
// Purpose: FCM initialization and in-app notification management
// Depends on: firebase_messaging, core/api_client.dart, models/models.dart

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import '../../core/api_client.dart';
import '../../models/models.dart';

class NotificationService {
  final List<AppNotification> _notifications = [];

  List<AppNotification> get notifications => List.unmodifiable(_notifications);
  int get unreadCount => _notifications.where((n) => !n.isRead).length;

  Future<void> initFCM(String userId) async {
    FirebaseMessaging messaging = FirebaseMessaging.instance;

    NotificationSettings settings = await messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );

    if (settings.authorizationStatus == AuthorizationStatus.authorized) {
      String? token = await messaging.getToken();
      if (token != null) {
        await _updateFCMToken(userId, token);
      }
    }

    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      if (message.notification != null) {
        _addNotification(
          AppNotification(
            title: message.notification!.title ?? 'Notification',
            body: message.notification!.body ?? '',
            type: message.data['type'] ?? 'general',
            createdAt: DateTime.now(),
            isRead: false,
          ),
        );
      }
    });
  }

  Future<void> _updateFCMToken(String userId, String token) async {
    try {
      await apiClient.post(
        '/employees/$userId/fcm-token',
        data: {'fcmToken': token},
      );
    } catch (e) {
      debugPrint('FCM Token Update Error: $e');
    }
  }

  void _addNotification(AppNotification notification) {
    _notifications.insert(0, notification);
  }

  void markAllRead() {
    for (var i = 0; i < _notifications.length; i++) {
      // Logic to mark as read (if model allowed mutation)
      // Since it's immutable in our models.dart, we'd normally replace it
    }
  }
}

final notificationService = NotificationService();
