// Feature: Notification Provider
// Purpose: Riverpod notifier for notifications
// Depends on: riverpod, notification_service.dart

import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'notification_service.dart';
import '../../models/models.dart';

part 'notification_provider.g.dart';

@riverpod
class NotificationNotifier extends _$NotificationNotifier {
  @override
  List<AppNotification> build() {
    return notificationService.notifications;
  }

  void refresh() {
    state = notificationService.notifications;
  }

  void markAllRead() {
    notificationService.markAllRead();
    refresh();
  }
}
