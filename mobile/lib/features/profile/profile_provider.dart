// Feature: Profile Provider
// Purpose: State management for employee profile
// Depends on: riverpod, profile_service.dart, core/local_storage.dart

import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'profile_service.dart';
import '../../core/local_storage.dart';
import '../../models/models.dart';

part 'profile_provider.g.dart';

@riverpod
class ProfileNotifier extends _$ProfileNotifier {
  @override
  FutureOr<Employee> build() async {
    final userData = await LocalStorage.getUserInfo();
    final userId = userData['userId'];

    if (userId == null) throw Exception('User ID not found');

    return await profileService.getProfile(userId);
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      final userData = await LocalStorage.getUserInfo();
      final userId = userData['userId'];
      if (userId == null) throw Exception('User ID not found');

      return await profileService.getProfile(userId);
    });
  }
}
