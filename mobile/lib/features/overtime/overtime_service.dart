// Feature: Overtime Service
// Purpose: API calls for fetching overtime requests
// Depends on: core/api_client.dart, models/models.dart

import '../../core/api_client.dart';
import '../../models/models.dart';

class OvertimeService {
  Future<List<OvertimeRequest>> getMyOvertime() async {
    final response = await apiClient.get(
      '/overtime',
      queryParameters: {'employeeId': 'mine'},
    );

    final data = response.data;
    if (data['success']) {
      return (data['data'] as List)
          .map((json) => OvertimeRequest.fromJson(json))
          .toList();
    }
    throw Exception(data['message'] ?? 'Failed to fetch overtime records');
  }
}

final overtimeService = OvertimeService();
