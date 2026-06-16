// Feature: Auth Provider
// Purpose: Riverpod notifier for authentication state
// Depends on: flutter_riverpod, auth_service.dart, navigation/app_router.dart

import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'auth_service.dart';
import '../../navigation/app_router.dart';

part 'auth_provider.g.dart';

@riverpod
class AuthNotifier extends _$AuthNotifier {
  @override
  FutureOr<bool> build() async {
    return await authService.isLoggedIn();
  }

  Future<void> login(String email, String password) async {
    state = const AsyncValue.loading();
    try {
      await authService.login(email, password);
      state = const AsyncValue.data(true);
      appRouter.go('/home');
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> logout() async {
    state = const AsyncValue.loading();
    try {
      await authService.logout();
      state = const AsyncValue.data(false);
      appRouter.go('/login');
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }
}
