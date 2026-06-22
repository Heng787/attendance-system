// Feature: Balance Card
// Purpose: Display leave balance with a progress bar
// Depends on: flutter/material.dart

import 'package:flutter/material.dart';

class BalanceCard extends StatelessWidget {
  final String type;
  final double allocated;
  final double used;
  final double remaining;
  final Color color;

  const BalanceCard({
    super.key,
    required this.type,
    required this.allocated,
    required this.used,
    required this.remaining,
    required this.color,
  });

  /// Shows whole numbers without a decimal point (6 instead of 6.0)
  /// and keeps fractional values as-is (0.5).
  static String _fmt(double n) =>
      n == n.truncateToDouble() ? n.toInt().toString() : n.toString();

  @override
  Widget build(BuildContext context) {
    final double progress = allocated > 0 ? used / allocated : 0;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 12,
                  height: 12,
                  decoration: BoxDecoration(
                    color: color,
                    shape: BoxShape.circle,
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  type,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            ClipRRect(
              borderRadius: BorderRadius.circular(4),
              child: LinearProgressIndicator(
                value: progress,
                backgroundColor: color.withOpacity(0.1),
                valueColor: AlwaysStoppedAnimation<Color>(color),
                minHeight: 8,
              ),
            ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${_fmt(used)} used · ${_fmt(remaining)} remaining',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: Theme.of(
                          context,
                        ).colorScheme.onSurface.withOpacity(0.7),
                      ),
                ),
                Text(
                  'of ${_fmt(allocated)} days',
                  style: Theme.of(
                    context,
                  ).textTheme.bodySmall?.copyWith(fontWeight: FontWeight.bold),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
