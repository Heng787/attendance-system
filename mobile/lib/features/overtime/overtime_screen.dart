// Feature: Overtime Screen
// Purpose: Screen to display overtime history and summaries
// Depends on: flutter/material.dart, flutter_riverpod, overtime_provider.dart, shared/widgets/status_chip.dart, shared/utils/date_utils.dart

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'overtime_provider.dart';
import '../../shared/widgets/status_chip.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

class OvertimeScreen extends ConsumerWidget {
  const OvertimeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final overtimeAsync = ref.watch(overtimeNotifierProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('My Overtime')),
      body: overtimeAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('Error: $err')),
        data: (list) {
          if (list.isEmpty) {
            return const EmptyState(
              icon: Icons.more_time_outlined,
              message: 'No overtime records found',
            );
          }

          final approvedThisMonth = _calculateTotal(list, isMonth: true);
          final approvedThisYear = _calculateTotal(list, isMonth: false);

          return Column(
            children: [
              // Summary Cards
              Padding(
                padding: const EdgeInsets.all(16.0),
                child: Row(
                  children: [
                    Expanded(
                      child: _buildSummaryCard(
                        'This Month',
                        formatDuration(approvedThisMonth),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: _buildSummaryCard(
                        'This Year',
                        formatDuration(approvedThisYear),
                      ),
                    ),
                  ],
                ),
              ),
              const Divider(height: 1),
              // List
              Expanded(
                child: RefreshIndicator(
                  onRefresh: () =>
                      ref.read(overtimeNotifierProvider.notifier).refresh(),
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: list.length,
                    itemBuilder: (context, index) {
                      final ot = list[index];
                      return Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        child: Container(
                          decoration: BoxDecoration(
                            border: ot.status == 'APPROVED'
                                ? const Border(
                                    left: BorderSide(
                                      color: AppTheme.primary,
                                      width: 4,
                                    ),
                                  )
                                : null,
                          ),
                          padding: const EdgeInsets.all(16),
                          child: Row(
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    formatDate(ot.createdAt),
                                    style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    formatDuration(ot.overtimeMinutes),
                                    style: const TextStyle(
                                      fontSize: 16,
                                      color: AppTheme.primary,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ],
                              ),
                              const Spacer(),
                              StatusChip(status: ot.status),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  int _calculateTotal(List<dynamic> list, {required bool isMonth}) {
    final now = DateTime.now();
    return list
        .where((ot) => ot.status == 'APPROVED')
        .where((ot) {
          if (isMonth)
            return ot.createdAt.month == now.month &&
                ot.createdAt.year == now.year;
          return ot.createdAt.year == now.year;
        })
        .fold(0, (sum, ot) => sum + (ot.overtimeMinutes as int));
  }

  Widget _buildSummaryCard(String title, String value) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppTheme.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(color: AppTheme.textSecondary, fontSize: 12),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppTheme.primary,
            ),
          ),
        ],
      ),
    );
  }
}
