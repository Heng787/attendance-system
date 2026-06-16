// Feature: Attendance Provider
// Purpose: State management for the attendance calendar
// Depends on: riverpod, attendance_service.dart

import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'attendance_service.dart';
import '../../models/models.dart';

part 'attendance_provider.g.dart';

class AttendanceState {
  final int month;
  final int year;
  final List<AttendanceLog> logs;

  AttendanceState({
    required this.month,
    required this.year,
    this.logs = const [],
  });

  AttendanceState copyWith({int? month, int? year, List<AttendanceLog>? logs}) {
    return AttendanceState(
      month: month ?? this.month,
      year: year ?? this.year,
      logs: logs ?? this.logs,
    );
  }
}

@riverpod
class AttendanceNotifier extends _$AttendanceNotifier {
  @override
  FutureOr<AttendanceState> build() async {
    final now = DateTime.now();
    return _loadLogs(now.month, now.year);
  }

  Future<AttendanceState> _loadLogs(int month, int year) async {
    try {
      final logs = await attendanceService.getMyLogs(month: month, year: year);
      return AttendanceState(month: month, year: year, logs: logs);
    } catch (e) {
      throw e.toString();
    }
  }

  Future<void> changeMonth(int offset) async {
    final current = state.value;
    if (current == null) return;

    state = const AsyncValue.loading();

    int newMonth = current.month + offset;
    int newYear = current.year;

    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }

    state = await AsyncValue.guard(() => _loadLogs(newMonth, newYear));
  }
}
