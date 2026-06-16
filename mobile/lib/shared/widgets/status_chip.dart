// Feature: Status Chip
// Purpose: Display attendance status with appropriate colors
// Depends on: flutter/material.dart, core/theme.dart

import 'package:flutter/material.dart';
import '../../core/theme.dart';

class StatusChip extends StatelessWidget {
  final String status;

  const StatusChip({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    Color color;
    String label;

    switch (status.toUpperCase()) {
      case 'ON_TIME':
        color = AppTheme.onTimeColor;
        label = 'On Time';
        break;
      case 'LATE':
        color = AppTheme.lateColor;
        label = 'Late';
        break;
      case 'EARLY_OUT':
        color = AppTheme.earlyOutColor;
        label = 'Early Out';
        break;
      case 'ABSENT':
        color = AppTheme.absentColor;
        label = 'Absent';
        break;
      case 'OT':
        color = Colors.purple;
        label = 'Overtime';
        break;
      default:
        color = AppTheme.textSecondary;
        label = status;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.15),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color.withOpacity(0.5), width: 1),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
