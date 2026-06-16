// Feature: Profile Service
// Purpose: API calls for employee profile and password changes
// Depends on: core/api_client.dart, models/models.dart

import '../../core/api_client.dart';
import '../../models/models.dart';

class ProfileService {
  Future<Employee> getProfile(String userId) async {
    final response = await apiClient.get('/employees/$userId');
    final data = response.data;
    if (data['success']) {
      return Employee.fromJson(data['data']);
    }
    throw Exception(data['message'] ?? 'Failed to fetch profile');
  }

  Future<void> changePassword(
    String currentPassword,
    String newPassword,
  ) async {
    final response = await apiClient.patch(
      '/auth/change-password',
      data: {'currentPassword': currentPassword, 'newPassword': newPassword},
    );
    if (!response.data['success']) {
      throw Exception(response.data['message'] ?? 'Failed to change password');
    }
  }
}

final profileService = ProfileService();
