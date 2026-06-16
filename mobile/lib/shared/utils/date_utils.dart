// Feature: Date Utils
// Purpose: Helper functions for date and time formatting
// Depends on: intl

import 'package:intl/intl.dart';

String formatDate(DateTime d) {
  return DateFormat('EEE, dd MMM yyyy').format(d);
}

String formatTime(DateTime d) {
  return DateFormat('HH:mm').format(d);
}

String formatDuration(int minutes) {
  final h = minutes ~/ 60;
  final m = minutes % 60;
  if (h > 0) return '${h}h ${m}m';
  return '${m}m';
}

String timeAgo(DateTime d) {
  final diff = DateTime.now().difference(d);
  if (diff.inDays > 365) return '${(diff.inDays / 365).floor()}y ago';
  if (diff.inDays > 30) return '${(diff.inDays / 30).floor()}mo ago';
  if (diff.inDays > 0) return '${diff.inDays}d ago';
  if (diff.inHours > 0) return '${diff.inHours}h ago';
  if (diff.inMinutes > 0) return '${diff.inMinutes}m ago';
  return 'just now';
}

DateTime getUTCMidnight(DateTime d) {
  return DateTime.utc(d.year, d.month, d.day);
}

int calcWorkingDays(DateTime start, DateTime end) {
  int count = 0;
  DateTime current = start;
  while (current.isBefore(end) || current.isAtSameMomentAs(end)) {
    if (current.weekday != DateTime.saturday &&
        current.weekday != DateTime.sunday) {
      count++;
    }
    current = current.add(const Duration(days: 1));
  }
  return count;
}
