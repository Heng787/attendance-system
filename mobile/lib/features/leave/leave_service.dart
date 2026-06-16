// Feature: Leave Service
// Purpose: API calls for leave balances and requests
// Depends on: core/api_client.dart, models/models.dart

import '../../core/api_client.dart';
import '../../models/models.dart';

class LeaveService {
  Future<List<LeaveBalance>> getMyBalances() async {
    final response = await apiClient.get('/leave/my/balances');
    final data = response.data;
    if (data['success']) {
      return (data['data'] as List)
          .map((json) => LeaveBalance.fromJson(json))
          .toList();
    }
    throw Exception(data['message'] ?? 'Failed to fetch balances');
  }

  Future<List<LeaveRequest>> getMyRequests() async {
    final response = await apiClient.get('/leave/my');
    final data = response.data;
    if (data['success']) {
      return (data['data'] as List)
          .map((json) => LeaveRequest.fromJson(json))
          .toList();
    }
    throw Exception(data['message'] ?? 'Failed to fetch requests');
  }

  Future<LeaveRequest> submitRequest({
    required String type,
    required DateTime startDate,
    required DateTime endDate,
    required String reason,
    String? documentUrl,
  }) async {
    final response = await apiClient.post(
      '/leave/request',
      data: {
        'type': type,
        'startDate': startDate.toIso8601String(),
        'endDate': endDate.toIso8601String(),
        'reason': reason,
        if (documentUrl != null) 'documentUrl': documentUrl,
      },
    );

    final data = response.data;
    if (data['success']) {
      return LeaveRequest.fromJson(data['data']);
    }
    throw Exception(data['message'] ?? 'Failed to submit request');
  }

  Future<void> cancelRequest(String requestId) async {
    final response = await apiClient.patch('/leave/$requestId/cancel');
    if (!response.data['success']) {
      throw Exception(response.data['message'] ?? 'Failed to cancel request');
    }
  }
}

final leaveService = LeaveService();
