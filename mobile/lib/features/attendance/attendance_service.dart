// Feature: Attendance Service
// Purpose: API calls for fetching attendance logs
// Depends on: core/api_client.dart, models/models.dart

import '../../core/api_client.dart';
import '../../models/models.dart';

class AttendanceService {
  Future<List<AttendanceLog>> getMyLogs({
    required int month,
    required int year,
  }) async {
    final fromDate = DateTime(year, month, 1).toIso8601String().split('T')[0];
    final toDate = DateTime(year, month + 1, 0).toIso8601String().split('T')[0];

    final response = await apiClient.get(
      '/attendance/logs',
      queryParameters: {'employeeId': 'mine', 'from': fromDate, 'to': toDate},
    );

    final data = response.data;
    if (data['success']) {
      return (data['data'] as List)
          .map((json) => AttendanceLog.fromJson(json))
          .toList();
    } else {
      throw Exception(data['message'] ?? 'Failed to fetch logs');
    }
  }
}

final attendanceService = AttendanceService();
