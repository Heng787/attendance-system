// Feature: Leave Type Badge
// Purpose: Display leave type with distinct colors
// Depends on: flutter/material.dart

import 'package:flutter/material.dart';

class LeaveTypeBadge extends StatelessWidget {
  final String type;

  const LeaveTypeBadge({super.key, required this.type});

  @override
  Widget build(BuildContext context) {
    Color color;
    String label;

    switch (type.toUpperCase()) {
      case 'ANNUAL':
        color = const Color(0xFF1D9E75);
        label = 'Annual';
        break;
      case 'PERSONAL':
        color = const Color(0xFFEF9F27);
        label = 'Personal';
        break;
      case 'NON_PERSONAL':
        color = Colors.purple;
        label = 'Non-Personal';
        break;
      default:
        color = Colors.grey;
        label = type;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(4),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 11,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }
}
