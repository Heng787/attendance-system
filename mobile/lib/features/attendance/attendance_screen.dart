// Feature: Attendance Screen
// Purpose: Calendar view of attendance history
// Depends on: flutter/material.dart, flutter_riverpod, attendance_provider.dart, shared/widgets/status_chip.dart, shared/utils/date_utils.dart

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'attendance_provider.dart';
import '../../models/models.dart';
import '../../shared/widgets/status_chip.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

class AttendanceScreen extends ConsumerWidget {
  const AttendanceScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final attendanceAsync = ref.watch(attendanceNotifierProvider);

    return attendanceAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, stack) => Center(child: Text('Error: $err')),
      data: (state) {
        final daysInMonth = DateUtils.getDaysInMonth(state.year, state.month);
        final firstDayOfMonth = DateTime(state.year, state.month, 1);

        // Convert weekday (Mon=1, Sun=7) to match Sunday-first grid index (Sun=0, Mon=1...)
        final int prefixSpaces = firstDayOfMonth.weekday == DateTime.sunday
            ? 0
            : firstDayOfMonth.weekday;

        // PERFORMANCE OPTIMIZATION: Map logs by date string for O(1) lookups in grid
        final Map<String, AttendanceLog> logsMap = {
          for (var log in state.logs)
            '${log.date.year}-${log.date.month}-${log.date.day}': log
        };

        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Month Selector
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  IconButton(
                    icon: const Icon(Icons.chevron_left),
                    onPressed: () => ref
                        .read(attendanceNotifierProvider.notifier)
                        .changeMonth(-1),
                  ),
                  Text(
                    '${_getMonthName(state.month)} ${state.year}',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.chevron_right),
                    onPressed: () => ref
                        .read(attendanceNotifierProvider.notifier)
                        .changeMonth(1),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Summary row
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    _buildSummaryChip(
                        'On Time',
                        _countStatus(state.logs, 'ON_TIME'),
                        AppTheme.onTimeColor),
                    _buildSummaryChip('Late', _countStatus(state.logs, 'LATE'),
                        AppTheme.lateColor),
                    _buildSummaryChip(
                        'Early Out',
                        _countStatus(state.logs, 'EARLY_OUT'),
                        AppTheme.secondary),
                    _buildSummaryChip(
                        'Absent',
                        _countStatus(state.logs, 'ABSENT'),
                        AppTheme.absentColor),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // Calendar Grid
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 7,
                  mainAxisSpacing: 8,
                  crossAxisSpacing: 8,
                ),
                itemCount: 7 + daysInMonth + prefixSpaces,
                itemBuilder: (context, index) {
                  // 1. Weekday headers
                  if (index < 7) {
                    final weekDays = [
                      'Sun',
                      'Mon',
                      'Tue',
                      'Wed',
                      'Thu',
                      'Fri',
                      'Sat'
                    ];
                    return Center(
                      child: Text(
                        weekDays[index],
                        style: const TextStyle(
                          color: AppTheme.textSecondary,
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    );
                  }

                  // 2. Padding days at start of month
                  final int dayIndex = index - 7 - prefixSpaces + 1;
                  if (dayIndex <= 0 || dayIndex > daysInMonth) {
                    return const SizedBox.shrink();
                  }

                  // 3. Valid calendar day execution
                  final date = DateTime(state.year, state.month, dayIndex);
                  final logKey = '${date.year}-${date.month}-${date.day}';
                  final log = logsMap[logKey];

                  final isToday = DateUtils.isSameDay(date, DateTime.now());
                  final isFuture = date.isAfter(DateTime.now());

                  return _buildCalendarDay(
                    context,
                    dayIndex,
                    log,
                    isToday,
                    isFuture,
                  );
                },
              ),
            ],
          ),
        );
      },
    );
  }

  int _countStatus(List<AttendanceLog> logs, String status) {
    return logs.where((l) => l.status == status).length;
  }

  Widget _buildSummaryChip(String label, int count, Color color) {
    return Container(
      margin: const EdgeInsets.only(right: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withValues(alpha: 0.3)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            count.toString(),
            style: TextStyle(
              color: color,
              fontWeight: FontWeight.bold,
              fontSize: 16,
            ),
          ),
          Text(label, style: TextStyle(color: color, fontSize: 10)),
        ],
      ),
    );
  }

  Widget _buildCalendarDay(
    BuildContext context,
    int day,
    AttendanceLog? log,
    bool isToday,
    bool isFuture,
  ) {
    Color? bgColor;
    Color? borderColor;
    Color textColor = AppTheme.textPrimary;

    if (log != null) {
      switch (log.status) {
        case 'ON_TIME':
          bgColor = AppTheme.onTimeColor.withValues(alpha: 0.1);
          borderColor = AppTheme.onTimeColor;
          break;
        case 'LATE':
          bgColor = AppTheme.lateColor.withValues(alpha: 0.1);
          borderColor = AppTheme.lateColor;
          break;
        case 'EARLY_OUT':
          bgColor = AppTheme.secondary.withValues(alpha: 0.1);
          borderColor = AppTheme.secondary;
          break;
        case 'ABSENT':
          bgColor = AppTheme.absentColor.withValues(alpha: 0.1);
          borderColor = AppTheme.absentColor;
          break;
      }
    }

    if (isFuture) {
      textColor = AppTheme.textSecondary.withValues(alpha: 0.5);
    }

    final bool isClickable = log != null && !isFuture;

    return GestureDetector(
      onTap: isClickable ? () => _showDayDetail(context, log) : null,
      child: Container(
        decoration: BoxDecoration(
          color: bgColor ??
              (isToday
                  ? AppTheme.primary.withValues(alpha: 0.05)
                  : Colors.transparent),
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: isToday
                ? AppTheme.primary
                : (borderColor ??
                    AppTheme.textSecondary.withValues(alpha: 0.15)),
            width: isToday ? 2 : 1,
          ),
        ),
        child: Center(
          child: Text(
            day.toString(),
            style: TextStyle(
              color: textColor,
              fontWeight:
                  isToday || log != null ? FontWeight.bold : FontWeight.normal,
            ),
          ),
        ),
      ),
    );
  }

  void _showDayDetail(BuildContext context, AttendanceLog log) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              formatDate(log.date),
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            _buildDetailRow('Status', StatusChip(status: log.status)),
            if (log.checkIn != null)
              _buildDetailRow(
                'Check In',
                Text(
                    '${formatTime(log.checkIn!.time)} (${log.checkIn!.method})'),
              ),
            if (log.checkOut != null)
              _buildDetailRow(
                'Check Out',
                Text(
                    '${formatTime(log.checkOut!.time)} (${log.checkOut!.method})'),
              ),
            if (log.geofenceViolation)
              _buildDetailRow(
                'Warning',
                const Text(
                  'Outside Work Zone',
                  style: TextStyle(
                      color: AppTheme.lateColor, fontWeight: FontWeight.w500),
                ),
              ),
            if (log.overtimeMinutes > 0)
              _buildDetailRow(
                'Overtime',
                Text(formatDuration(log.overtimeMinutes)),
              ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailRow(String label, Widget value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppTheme.textSecondary)),
          value,
        ],
      ),
    );
  }

  String _getMonthName(int month) {
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December'
    ];
    return months[month - 1];
  }
}
