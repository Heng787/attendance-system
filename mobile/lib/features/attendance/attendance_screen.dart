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

    return Scaffold(
      appBar: AppBar(title: const Text('Attendance History')),
      body: attendanceAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('Error: $err')),
        data: (state) {
          // PERFORMANCE OPTIMIZATION: Map logs by date string for O(1) lookups
          final Map<String, AttendanceLog> logsMap = {
            for (var log in state.logs)
              '${log.date.year}-${log.date.month}-${log.date.day}': log
          };

          return SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                MonthSelector(state: state),
                const SizedBox(height: 20),
                SummaryRow(logs: state.logs),
                const SizedBox(height: 24),
                CalendarGrid(state: state, logsMap: logsMap),
              ],
            ),
          );
        },
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// EXTRACTED WIDGETS FOR PERFORMANCE AND READABILITY
// -----------------------------------------------------------------------------

class MonthSelector extends ConsumerWidget {
  final AttendanceState state; // Assuming your state class is named this

  const MonthSelector({super.key, required this.state});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        IconButton(
          icon: const Icon(Icons.chevron_left),
          onPressed: () =>
              ref.read(attendanceNotifierProvider.notifier).changeMonth(-1),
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
          onPressed: () =>
              ref.read(attendanceNotifierProvider.notifier).changeMonth(1),
        ),
      ],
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

class SummaryRow extends StatelessWidget {
  final List<AttendanceLog> logs;

  const SummaryRow({super.key, required this.logs});

  @override
  Widget build(BuildContext context) {
    // SINGLE PASS OPTIMIZATION: Count all statuses in one loop
    int onTime = 0, late = 0, earlyOut = 0, absent = 0;

    for (var log in logs) {
      switch (log.status) {
        case 'ON_TIME':
          onTime++;
          break;
        case 'LATE':
          late++;
          break;
        case 'EARLY_OUT':
          earlyOut++;
          break;
        case 'ABSENT':
          absent++;
          break;
      }
    }

    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          SummaryChip(
              label: 'On Time', count: onTime, color: AppTheme.onTimeColor),
          SummaryChip(label: 'Late', count: late, color: AppTheme.lateColor),
          SummaryChip(
              label: 'Early Out', count: earlyOut, color: AppTheme.secondary),
          SummaryChip(
              label: 'Absent', count: absent, color: AppTheme.absentColor),
        ],
      ),
    );
  }
}

class SummaryChip extends StatelessWidget {
  final String label;
  final int count;
  final Color color;

  const SummaryChip({
    super.key,
    required this.label,
    required this.count,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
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
}

class CalendarGrid extends StatelessWidget {
  final AttendanceState state;
  final Map<String, AttendanceLog> logsMap;

  const CalendarGrid({super.key, required this.state, required this.logsMap});

  @override
  Widget build(BuildContext context) {
    final daysInMonth = DateUtils.getDaysInMonth(state.year, state.month);
    final firstDayOfMonth = DateTime(state.year, state.month, 1);
    final int prefixSpaces = firstDayOfMonth.weekday == DateTime.sunday
        ? 0
        : firstDayOfMonth.weekday;

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 7,
        mainAxisSpacing: 8,
        crossAxisSpacing: 8,
        childAspectRatio: 0.85, // Adjusts the shape of the day cells
      ),
      itemCount: 7 + daysInMonth + prefixSpaces,
      itemBuilder: (context, index) {
        // 1. Weekday headers
        if (index < 7) {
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

        final now = DateTime.now();
        final isToday = DateUtils.isSameDay(date, now);
        final isFuture = date.isAfter(now) && !isToday;

        return CalendarDayCell(
          day: dayIndex,
          log: log,
          isToday: isToday,
          isFuture: isFuture,
          fullDate: date,
        );
      },
    );
  }
}

class CalendarDayCell extends StatelessWidget {
  final int day;
  final AttendanceLog? log;
  final bool isToday;
  final bool isFuture;
  final DateTime fullDate;

  const CalendarDayCell({
    super.key,
    required this.day,
    required this.log,
    required this.isToday,
    required this.isFuture,
    required this.fullDate,
  });

  @override
  Widget build(BuildContext context) {
    Color? bgColor;
    Color? borderColor;
    Color textColor = AppTheme.textPrimary;

    if (log != null) {
      switch (log!.status) {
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

    if (isFuture) textColor = AppTheme.textSecondary.withValues(alpha: 0.5);

    final bool isClickable = log != null && !isFuture;

    return GestureDetector(
      onTap: isClickable ? () => _showDayDetail(context) : null,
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

  void _showDayDetail(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.surface,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                formatDate(fullDate),
                style:
                    const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              _DetailRow(
                  label: 'Status', value: StatusChip(status: log!.status)),
              if (log!.checkIn != null)
                _DetailRow(
                  label: 'Check In',
                  value: Text(
                      '${formatTime(log!.checkIn!.time)} (${log!.checkIn!.method})'),
                ),
              if (log!.checkOut != null)
                _DetailRow(
                  label: 'Check Out',
                  value: Text(
                      '${formatTime(log!.checkOut!.time)} (${log!.checkOut!.method})'),
                ),
              if (log!.geofenceViolation)
                const _DetailRow(
                  label: 'Warning',
                  value: Text(
                    'Outside Work Zone',
                    style: TextStyle(
                        color: AppTheme.lateColor, fontWeight: FontWeight.w500),
                  ),
                ),
              if (log!.overtimeMinutes > 0)
                _DetailRow(
                  label: 'Overtime',
                  value: Text(formatDuration(log!.overtimeMinutes)),
                ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}

class _DetailRow extends StatelessWidget {
  final String label;
  final Widget value;

  const _DetailRow({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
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
}
