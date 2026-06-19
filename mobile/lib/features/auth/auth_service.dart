// Feature: Auth Service
// Purpose: API calls for authentication
// Depends on: core/api_client.dart, core/local_storage.dart

import '../../core/api_client.dart';
import '../../core/local_storage.dart';

class AuthService {
  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await apiClient.post(
      '/auth/login',
      data: {'email': email, 'password': password},
    );

    final data = response.data;
    if (data['success'] == true ||
        data['statusCode'] == 200 ||
        data['data'] != null) {
      final authData = data['data'];

      // 💡 FIXED 1: Changed positional parameters to matching named parameters
      await LocalStorage.saveTokens(
        access: authData['accessToken'],
        refresh: authData['refreshToken'],
      );

      // 💡 FIXED 2: Updated to use 'saveUserInfo' with its correct named parameters
      await LocalStorage.saveUserInfo(
        userId: authData['user']['_id'] ?? '',
        role: authData['user']['role'] ?? '',
      );

      return authData['user'];
    } else {
      throw Exception(data['message'] ?? 'Login failed');
    }
  }

  Future<void> logout() async {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Ignore logout errors
    } finally {
      await LocalStorage.clearAll();
    }
  }

  Future<bool> isLoggedIn() async {
    final token = await LocalStorage.getAccessToken();
    return token != null;
  }
}

final authService = AuthService();
