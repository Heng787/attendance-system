// Feature: Home Service
// Purpose: API calls for today's status and check-in/out
// Depends on: core/api_client.dart, models/models.dart, geolocator

import 'package:geolocator/geolocator.dart';
import '../../core/api_client.dart';
import '../../models/models.dart';

class HomeService {
  Future<AttendanceLog?> getTodayStatus(String employeeId) async {
    final today = DateTime.now();
    final dateStr = today.toIso8601String().split('T')[0];

    final response = await apiClient.get(
      '/attendance/logs',
      queryParameters: {
        'employeeId': employeeId,
        'from': dateStr,
        'to': dateStr,
      },
    );

    final data = response.data;
    if (data['success'] && (data['data'] as List).isNotEmpty) {
      return AttendanceLog.fromJson(data['data'][0]);
    }
    return null;
  }

  Future<AttendanceLog> checkIn({
    required double lat,
    required double lng,
    String method = 'TAP',
    String? qrToken,
  }) async {
    final response = await apiClient.post(
      '/attendance/checkin',
      data: {
        'lat': lat,
        'lng': lng,
        'method': method,
        if (qrToken != null) 'qrToken': qrToken,
      },
    );

    final data = response.data;
    if (data['success']) {
      return AttendanceLog.fromJson(data['data']);
    } else {
      throw Exception(data['message'] ?? 'Check-in failed');
    }
  }

  Future<AttendanceLog> checkOut({
    required double lat,
    required double lng,
    String method = 'TAP',
  }) async {
    final response = await apiClient.post(
      '/attendance/checkout',
      data: {'lat': lat, 'lng': lng, 'method': method},
    );

    final data = response.data;
    if (data['success']) {
      return AttendanceLog.fromJson(data['data']);
    } else {
      throw Exception(data['message'] ?? 'Check-out failed');
    }
  }
}

final homeService = HomeService();
