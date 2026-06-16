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
    if (data['success']) {
      final authData = data['data'];
      await LocalStorage.saveTokens(
        authData['accessToken'],
        authData['refreshToken'],
      );
      await LocalStorage.saveUser(
        userId: authData['user']['_id'],
        role: authData['user']['role'],
        email: authData['user']['email'],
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
