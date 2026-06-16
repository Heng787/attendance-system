// Feature: Leave Screen
// Purpose: Main screen for leave management (Balances and History)
// Depends on: flutter/material.dart, flutter_riverpod, leave_provider.dart, shared/widgets/balance_card.dart, shared/widgets/leave_type_badge.dart

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'leave_provider.dart';
import '../../shared/widgets/balance_card.dart';
import '../../shared/widgets/leave_type_badge.dart';
import '../../shared/widgets/status_chip.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/primary_button.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

class LeaveScreen extends ConsumerWidget {
  const LeaveScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          toolbarHeight: 0,
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Balances'),
              Tab(text: 'History'),
            ],
            indicatorColor: AppTheme.primary,
            labelColor: AppTheme.primary,
          ),
        ),
        body: TabBarView(children: [_BalancesTab(), _HistoryTab()]),
      ),
    );
  }
}

class _BalancesTab extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final leaveAsync = ref.watch(leaveNotifierProvider);

    return leaveAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, stack) => Center(child: Text('Error: $err')),
      data: (state) {
        if (state.balances.isEmpty) {
          return const EmptyState(
            icon: Icons.account_balance_wallet_outlined,
            message: 'No leave balances found',
          );
        }

        return Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            children: [
              Expanded(
                child: ListView.builder(
                  itemCount: state.balances.length,
                  itemBuilder: (context, index) {
                    final b = state.balances[index];
                    Color color;
                    if (b.type == 'ANNUAL')
                      color = AppTheme.onTimeColor;
                    else if (b.type == 'PERSONAL')
                      color = AppTheme.lateColor;
                    else
                      color = Colors.purple;

                    return BalanceCard(
                      type: b.type,
                      allocated: b.allocated,
                      used: b.used,
                      remaining: b.remaining,
                      color: color,
                    );
                  },
                ),
              ),
              const SizedBox(height: 16),
              PrimaryButton(
                label: 'Request Leave',
                onPressed: () => context.push('/leave/request'),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _HistoryTab extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final leaveAsync = ref.watch(leaveNotifierProvider);

    return leaveAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, stack) => Center(child: Text('Error: $err')),
      data: (state) {
        if (state.requests.isEmpty) {
          return const EmptyState(
            icon: Icons.history,
            message: 'No leave history',
          );
        }

        return RefreshIndicator(
          onRefresh: () => ref.read(leaveNotifierProvider.notifier).refresh(),
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: state.requests.length,
            itemBuilder: (context, index) {
              final req = state.requests[index];
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          LeaveTypeBadge(type: req.type),
                          StatusChip(status: req.status),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        '${formatDate(req.startDate)} – ${formatDate(req.endDate)}',
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${req.totalDays} working days',
                        style: const TextStyle(
                          color: AppTheme.textSecondary,
                          fontSize: 12,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        req.reason,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(fontSize: 13),
                      ),
                      if (req.status == 'PENDING') ...[
                        const Divider(height: 24),
                        Align(
                          alignment: Alignment.centerRight,
                          child: TextButton(
                            onPressed: () =>
                                _showCancelDialog(context, ref, req.id),
                            child: const Text(
                              'Cancel Request',
                              style: TextStyle(color: AppTheme.absentColor),
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }

  void _showCancelDialog(BuildContext context, WidgetRef ref, String id) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Cancel Leave Request'),
        content: const Text('Are you sure you want to cancel this request?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('No'),
          ),
          TextButton(
            onPressed: () {
              ref.read(leaveNotifierProvider.notifier).cancelRequest(id);
              Navigator.pop(context);
            },
            child: const Text(
              'Yes, Cancel',
              style: TextStyle(color: AppTheme.absentColor),
            ),
          ),
        ],
      ),
    );
  }
}
