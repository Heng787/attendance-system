// Feature: Home Screen
// Purpose: Primary screen for check-in/out and live clock
// Depends on: flutter/material.dart, flutter_riverpod, home_provider.dart, shared/widgets/status_chip.dart, shared/utils/date_utils.dart
import 'package:intl/intl.dart';
import 'dart:async';
import 'package:attendance_mobile/models/models.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'home_provider.dart';
import '../profile/profile_provider.dart';
import '../../shared/widgets/status_chip.dart';
import '../../shared/widgets/primary_button.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen>
    with SingleTickerProviderStateMixin {
  late Timer _clockTimer;
  late DateTime _now;
  late AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _now = DateTime.now();
    _clockTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (mounted) {
        setState(() {
          _now = DateTime.now();
        });
      }
    });

    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _clockTimer.cancel();
    _pulseController.dispose();
    super.dispose();
  }

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  void _onCheckButtonPressed(HomeState state) {
    if (state.isCheckedIn) {
      ref.read(homeNotifierProvider.notifier).performCheckOut();
    } else {
      ref.read(homeNotifierProvider.notifier).performCheckIn().then((success) {
        if (success &&
            ref.read(homeNotifierProvider).value?.geofenceViolation == true) {
          _showGeofenceDialog();
        }
      });
    }
  }

  void _showGeofenceDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Outside Work Zone'),
        content: const Text(
          'You checked in from outside the designated work area. Your manager has been notified.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final homeAsync = ref.watch(homeNotifierProvider);
    final profileAsync = ref.watch(profileNotifierProvider);

    return homeAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, stack) => Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text('Error: $err'),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () => ref.refresh(homeNotifierProvider),
              child: const Text('Retry'),
            ),
          ],
        ),
      ),
      data: (state) {
        final String mainButtonLabel =
            state.isCheckedIn ? 'Check Out' : 'Check In';
        final Color mainButtonColor =
            state.isCheckedIn ? AppTheme.secondary : AppTheme.primary;

        return RefreshIndicator(
          onRefresh: () => ref.read(homeNotifierProvider.notifier).refresh(),
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _getGreeting(),
                          style: const TextStyle(
                            color: AppTheme.textSecondary,
                            fontSize: 14,
                          ),
                        ),
                        profileAsync.when(
                          data: (employee) => Text(
                            employee.name.isEmpty ? 'Employee' : employee.name,
                            style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          loading: () => const Text('Loading...'),
                          error: (_, __) => const Text('Employee'),
                        ),
                      ],
                    ),
                    const CircleAvatar(
                      radius: 24,
                      backgroundColor: AppTheme.surfaceVariant,
                      child: Icon(Icons.person, color: AppTheme.textPrimary),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // Date and Shift
                Row(
                  children: [
                    _buildInfoChip(
                      Icons.calendar_month_outlined,
                      formatDate(_now),
                    ),
                    const SizedBox(width: 8),
                    profileAsync.maybeWhen(
                      data: (employee) {
                        // Fixed logic: extract fields from single shift profile parameters
                        if (employee.shiftId == null ||
                            employee.shiftStart == null) {
                          return _buildInfoChip(
                              Icons.access_time_outlined, 'No shift today');
                        }

                        final startTime = employee.shiftStart ?? '--:--';
                        final endTime = employee.shiftEnd ?? '--:--';
                        final shiftName = employee.shiftName ?? 'Shift';

                        return _buildInfoChip(
                          Icons.access_time_outlined,
                          '$shiftName: $startTime - $endTime',
                        );
                      },
                      orElse: () => _buildInfoChip(
                          Icons.access_time_outlined, '--:-- - --:--'),
                    ),
                  ],
                ),
                const SizedBox(height: 48),

                // Live Clock
                Center(
                  child: Column(
                    children: [
                      Text(
                        formatTime(_now),
                        style: const TextStyle(
                          fontSize: 64,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 2,
                        ),
                      ),
                      const Text(
                        'Current time',
                        style: TextStyle(color: AppTheme.textSecondary),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 48),

                // Check-in Button
                Center(
                  child: GestureDetector(
                    onTap: state.isLoading
                        ? null
                        : () => _onCheckButtonPressed(state),
                    child: AnimatedBuilder(
                      animation: _pulseController,
                      builder: (context, child) {
                        return Container(
                          width: 160,
                          height: 160,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: mainButtonColor.withValues(
                                alpha: 0.2 + (0.3 * _pulseController.value),
                              ),
                              width: 10 + (10 * _pulseController.value),
                            ),
                          ),
                          child: Center(
                            child: Container(
                              width: 120,
                              height: 120,
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                color: AppTheme.background,
                                border: Border.all(
                                  color: mainButtonColor,
                                  width: 3,
                                ),
                              ),
                              child: state.isLoading
                                  ? const Center(
                                      child: CircularProgressIndicator(),
                                    )
                                  : Column(
                                      mainAxisAlignment:
                                          MainAxisAlignment.center,
                                      children: [
                                        Icon(
                                          state.isCheckedIn
                                              ? Icons.logout
                                              : Icons.login,
                                          color: mainButtonColor,
                                          size: 32,
                                        ),
                                        const SizedBox(height: 4),
                                        Text(
                                          mainButtonLabel,
                                          style: TextStyle(
                                            color: mainButtonColor,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ],
                                    ),
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                ),
                const SizedBox(height: 32),

                // Status row
                Center(
                  child: Column(
                    children: [
                      if (!state.isCheckedIn && state.checkOutTime == null)
                        const Text(
                          'Tap to start your shift',
                          style: TextStyle(color: AppTheme.textSecondary),
                        ),
                      if (state.isCheckedIn) ...[
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            StatusChip(status: state.status),
                            const SizedBox(width: 8),
                            Text(
                              state.checkInTime != null
                                  ? 'since ${formatTime(state.checkInTime!)}'
                                  : 'since --:--',
                              style: const TextStyle(
                                color: AppTheme.textSecondary,
                              ),
                            ),
                          ],
                        ),
                        if (state.geofenceViolation) ...[
                          const SizedBox(height: 8),
                          const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.warning_amber_rounded,
                                color: AppTheme.lateColor,
                                size: 16,
                              ),
                              SizedBox(width: 4),
                              Text(
                                'Checked in outside work zone',
                                style: TextStyle(
                                  color: AppTheme.lateColor,
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ],
                      if (!state.isCheckedIn && state.checkOutTime != null)
                        Text(
                          'Shift ended at ${formatTime(state.checkOutTime!)}',
                          style: const TextStyle(color: AppTheme.textSecondary),
                        ),
                    ],
                  ),
                ),
                const SizedBox(height: 40),

                // Stats row
                Row(
                  children: [
                    Expanded(
                      child: _buildStatCard(
                        'Today\'s hours',
                        state.checkInTime != null
                            ? formatDuration(
                                _now.difference(state.checkInTime!).inMinutes,
                              )
                            : '--:--',
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: _buildStatCard(
                        'Location',
                        state.geofenceViolation
                            ? 'Outside Zone'
                            : 'Inside Zone',
                        color: state.geofenceViolation
                            ? AppTheme.absentColor
                            : AppTheme.onTimeColor,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // QR Scan Button
                OutlinedButton.icon(
                  onPressed: () => context.push('/home/qr-scan'),
                  icon: const Icon(Icons.qr_code_scanner),
                  label: const Text('Scan QR Code'),
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size(double.infinity, 50),
                    side: const BorderSide(color: AppTheme.border),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
                const SizedBox(height: 32),

                // Today's log
                const Text(
                  'Today\'s log',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 12),
                if (state.todayLog == null)
                  const EmptyState(
                    icon: Icons.history,
                    message: 'No activity today',
                  )
                else
                  _buildLogItem(state.todayLog!),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildInfoChip(IconData icon, String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: AppTheme.surface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.border),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 16, color: AppTheme.primary),
          const SizedBox(width: 6),
          Text(label, style: const TextStyle(fontSize: 12)),
        ],
      ),
    );
  }

  Widget _buildStatCard(String title, String value, {Color? color}) {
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
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: color ?? AppTheme.textPrimary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLogItem(AttendanceLog log) {
    return Column(
      children: [
        if (log.checkIn != null)
          _buildLogRow(
            'Check In',
            formatTime(log.checkIn!.time),
            AppTheme.onTimeColor,
            log.checkIn!.method,
          ),
        if (log.checkOut != null)
          _buildLogRow(
            'Check Out',
            formatTime(log.checkOut!.time),
            AppTheme.secondary,
            log.checkOut!.method,
          ),
      ],
    );
  }

  Widget _buildLogRow(String type, String time, Color color, String method) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(color: color, shape: BoxShape.circle),
          ),
          const SizedBox(width: 16),
          Text(type, style: const TextStyle(fontWeight: FontWeight.w500)),
          const Spacer(),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
            decoration: BoxDecoration(
              color: AppTheme.surfaceVariant,
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text(
              method,
              style: const TextStyle(
                fontSize: 10,
                color: AppTheme.textSecondary,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Text(time, style: const TextStyle(fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
