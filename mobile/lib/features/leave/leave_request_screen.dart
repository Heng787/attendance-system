// Feature: Leave Request Screen
// Purpose: Form to submit a new leave request with flexible session options
// Depends on: flutter/material.dart, flutter_riverpod, leave_provider.dart

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'leave_provider.dart';
import '../../shared/widgets/primary_button.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

// ─── Session configuration ────────────────────────────────────────────────────

/// Sessions available when start == end (single day).
const _singleDaySessions = ['FULL_DAY', 'MORNING', 'AFTERNOON', 'CUSTOM_HOURS'];

/// Sessions available when end > start (multi-day).
const _multiDaySessions = ['FULL_DAYS', 'CUSTOM_HOURS_PER_DAY'];

const _sessionLabels = {
  'FULL_DAY': 'Full Day',
  'MORNING': 'Morning',
  'AFTERNOON': 'Afternoon',
  'CUSTOM_HOURS': 'Specific Hours',
  'FULL_DAYS': 'Full Days',
  'CUSTOM_HOURS_PER_DAY': 'Custom Hours/Day',
};

const _sessionSubtitles = {
  'FULL_DAY': '1 full day',
  'MORNING': 'Half day',
  'AFTERNOON': 'Half day',
  'CUSTOM_HOURS': 'Pick hours',
  'FULL_DAYS': 'All days',
  'CUSTOM_HOURS_PER_DAY': 'Pick hours',
};

// ─── Screen ───────────────────────────────────────────────────────────────────

class LeaveRequestScreen extends ConsumerStatefulWidget {
  const LeaveRequestScreen({super.key});

  @override
  ConsumerState<LeaveRequestScreen> createState() => _LeaveRequestScreenState();
}

class _LeaveRequestScreenState extends ConsumerState<LeaveRequestScreen> {
  final _formKey = GlobalKey<FormState>();

  String _selectedType = 'ANNUAL';
  DateTime? _startDate;
  DateTime? _endDate;
  String _session = 'FULL_DAY';
  TimeOfDay _customStartTime = const TimeOfDay(hour: 9, minute: 0);
  TimeOfDay _customEndTime = const TimeOfDay(hour: 17, minute: 0);
  final _reasonController = TextEditingController();
  XFile? _document;

  @override
  void dispose() {
    _reasonController.dispose();
    super.dispose();
  }

  // ─── Computed properties ──────────────────────────────────────────────────

  bool get _isSingleDay {
    if (_startDate == null || _endDate == null) return true;
    return _startDate!.year == _endDate!.year &&
        _startDate!.month == _endDate!.month &&
        _startDate!.day == _endDate!.day;
  }

  List<String> get _availableSessions =>
      _isSingleDay ? _singleDaySessions : _multiDaySessions;

  bool get _showTimePickers =>
      _session == 'CUSTOM_HOURS' || _session == 'CUSTOM_HOURS_PER_DAY';

  bool get _datesSelected => _startDate != null && _endDate != null;

  double _calculateTotalDays() {
    if (!_datesSelected) return 0;
    final wDays = calcWorkingDays(_startDate!, _endDate!).toDouble();

    double roundHalf(double n) => (n * 2).round() / 2.0;

    switch (_session) {
      case 'MORNING':
      case 'AFTERNOON':
        return 0.5;
      case 'CUSTOM_HOURS':
        final startMins = _customStartTime.hour * 60 + _customStartTime.minute;
        final endMins = _customEndTime.hour * 60 + _customEndTime.minute;
        if (endMins <= startMins) return 0.5;
        final hours = (endMins - startMins) / 60.0;
        return roundHalf(hours / 8.0).clamp(0.5, 1.0);
      case 'CUSTOM_HOURS_PER_DAY':
        final startMins = _customStartTime.hour * 60 + _customStartTime.minute;
        final endMins = _customEndTime.hour * 60 + _customEndTime.minute;
        if (endMins <= startMins || wDays == 0) return wDays;
        final hours = (endMins - startMins) / 60.0;
        final perDay = roundHalf(hours / 8.0).clamp(0.5, 1.0);
        return roundHalf(wDays * perDay);
      case 'FULL_DAYS':
      case 'FULL_DAY':
      default:
        return wDays;
    }
  }

  String get _durationSummary {
    final days = _calculateTotalDays();
    if (days == 0) return '';
    final dStr = days == days.truncate()
        ? '${days.toInt()} ${days == 1 ? 'day' : 'days'}'
        : '$days days';
    switch (_session) {
      case 'MORNING':
        return '$dStr · Morning only';
      case 'AFTERNOON':
        return '$dStr · Afternoon only';
      case 'CUSTOM_HOURS':
        return '$dStr · ${_fmt(_customStartTime)} – ${_fmt(_customEndTime)}';
      case 'CUSTOM_HOURS_PER_DAY':
        return '$dStr total · ${_fmt(_customStartTime)} – ${_fmt(_customEndTime)} each day';
      default:
        return dStr;
    }
  }

  String _fmt(TimeOfDay t) =>
      '${t.hour.toString().padLeft(2, '0')}:${t.minute.toString().padLeft(2, '0')}';

  // ─── Actions ──────────────────────────────────────────────────────────────

  Future<void> _pickDate(bool isStart) async {
    final today = DateTime.now();
    final initial = isStart ? today : (_startDate ?? today);

    final date = await showDatePicker(
      context: context,
      initialDate: initial,
      firstDate: today,
      lastDate: today.add(const Duration(days: 365)),
    );
    if (date == null) return;

    setState(() {
      if (isStart) {
        _startDate = date;
        // Auto-correct: end can't be before start
        if (_endDate != null && _endDate!.isBefore(date)) {
          _endDate = date;
        }
      } else {
        // End can't be before start
        _endDate = (_startDate != null && date.isBefore(_startDate!))
            ? _startDate
            : date;
      }
      // Reset session when date range type changes (single ↔ multi)
      _session = _isSingleDay ? 'FULL_DAY' : 'FULL_DAYS';
    });
  }

  Future<void> _pickTime(bool isStart) async {
    final initial = isStart ? _customStartTime : _customEndTime;
    final picked = await showTimePicker(context: context, initialTime: initial);
    if (picked == null) return;

    setState(() {
      if (isStart) {
        _customStartTime = picked;
        // If start is now >= end, push end forward by 1 hour
        final startMins = picked.hour * 60 + picked.minute;
        final endMins = _customEndTime.hour * 60 + _customEndTime.minute;
        if (startMins >= endMins) {
          final newEnd = startMins + 60;
          _customEndTime = TimeOfDay(hour: newEnd ~/ 60, minute: newEnd % 60);
        }
      } else {
        _customEndTime = picked;
      }
    });
  }

  void _onSessionSelected(String session) {
    setState(() => _session = session);
  }

  Future<void> _pickDocument() async {
    final file = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (file != null) setState(() => _document = file);
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate() || !_datesSelected) return;

    final totalDays = _calculateTotalDays();

    // Validate custom hours has a meaningful duration
    if (_showTimePickers) {
      final startMins = _customStartTime.hour * 60 + _customStartTime.minute;
      final endMins = _customEndTime.hour * 60 + _customEndTime.minute;
      if (endMins - startMins < 30) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('End time must be at least 30 min after start')),
        );
        return;
      }
    }

    // Guard: check local balance before hitting the network
    final leaveState = ref.read(leaveNotifierProvider).value;
    if (leaveState != null) {
      final match =
          leaveState.balances.where((b) => b.type == _selectedType).toList();
      if (match.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('No leave balance found for this type')),
        );
        return;
      }
      if (totalDays > match.first.remaining) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Insufficient leave balance')),
        );
        return;
      }
    }

    try {
      await ref.read(leaveNotifierProvider.notifier).submitRequest(
            type: _selectedType,
            startDate: _startDate!,
            endDate: _endDate!,
            reason: _reasonController.text.trim(),
            session: _session,
            documentUrl: _document?.name,
            customHoursStart: _showTimePickers ? _fmt(_customStartTime) : null,
            customHoursEnd: _showTimePickers ? _fmt(_customEndTime) : null,
          );

      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Leave request submitted successfully')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
        );
      }
    }
  }

  // ─── Build helpers ────────────────────────────────────────────────────────

  Widget _sectionLabel(String text) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Text(
          text,
          style: const TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 14,
          ),
        ),
      );

  Widget _buildDatePicker(String label, DateTime? date, VoidCallback onTap) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label,
            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
        const SizedBox(height: 8),
        InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(8),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
            decoration: BoxDecoration(
              color: AppTheme.surfaceVariant,
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  date != null
                      ? DateFormat('dd MMM yyyy').format(date)
                      : 'Select',
                  style: TextStyle(
                    color: date != null
                        ? AppTheme.textPrimary
                        : AppTheme.textSecondary,
                    fontSize: 13,
                  ),
                ),
                const Icon(Icons.calendar_today,
                    size: 16, color: AppTheme.textSecondary),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildTimePicker(String label, TimeOfDay time, VoidCallback onTap) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label,
              style:
                  const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
          const SizedBox(height: 8),
          InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(8),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
              decoration: BoxDecoration(
                color: AppTheme.surfaceVariant,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppTheme.primary.withOpacity(0.4)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    _fmt(time),
                    style: const TextStyle(
                      color: AppTheme.textPrimary,
                      fontWeight: FontWeight.w600,
                      fontSize: 15,
                    ),
                  ),
                  const Icon(Icons.access_time,
                      size: 16, color: AppTheme.primary),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSessionChip(String session) {
    final isSelected = _session == session;
    return GestureDetector(
      onTap: () => _onSessionSelected(session),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: isSelected
              ? AppTheme.primary.withOpacity(0.15)
              : AppTheme.surfaceVariant,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected ? AppTheme.primary : AppTheme.border,
            width: isSelected ? 1.5 : 1,
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              _sessionLabels[session] ?? session,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: isSelected ? AppTheme.primary : AppTheme.textPrimary,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              _sessionSubtitles[session] ?? '',
              style:
                  const TextStyle(fontSize: 10, color: AppTheme.textSecondary),
            ),
          ],
        ),
      ),
    );
  }

  // ─── Main build ───────────────────────────────────────────────────────────

  @override
  Widget build(BuildContext context) {
    final leaveAsync = ref.watch(leaveNotifierProvider);
    final isLoading = leaveAsync.isLoading;

    return Scaffold(
      appBar: AppBar(title: const Text('Request Leave')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // ── Leave Type ──────────────────────────────────────────────
              _sectionLabel('Leave Type'),
              Wrap(
                spacing: 8,
                children: ['ANNUAL', 'PERSONAL', 'NON_PERSONAL'].map((type) {
                  final isSelected = _selectedType == type;
                  return ChoiceChip(
                    label: Text(type.replaceAll('_', ' ')),
                    selected: isSelected,
                    onSelected: (_) => setState(() => _selectedType = type),
                    selectedColor: AppTheme.primary,
                    labelStyle: TextStyle(
                      color: isSelected ? Colors.white : AppTheme.textSecondary,
                      fontSize: 12,
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 24),

              // ── Dates ────────────────────────────────────────────────────
              _sectionLabel('Leave Dates'),
              Row(
                children: [
                  Expanded(
                      child: _buildDatePicker(
                          'Start Date', _startDate, () => _pickDate(true))),
                  const SizedBox(width: 16),
                  Expanded(
                      child: _buildDatePicker(
                          'End Date', _endDate, () => _pickDate(false))),
                ],
              ),
              const SizedBox(height: 24),

              // ── Session selector (only after dates are picked) ───────────
              if (_datesSelected) ...[
                _sectionLabel(_isSingleDay ? 'Duration' : 'Schedule Type'),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _availableSessions.map(_buildSessionChip).toList(),
                ),
                const SizedBox(height: 16),

                // ── Custom time pickers ──────────────────────────────────
                if (_showTimePickers) ...[
                  Row(
                    children: [
                      _buildTimePicker(
                          'From', _customStartTime, () => _pickTime(true)),
                      const SizedBox(width: 16),
                      _buildTimePicker(
                          'To', _customEndTime, () => _pickTime(false)),
                    ],
                  ),
                  const SizedBox(height: 12),
                ],

                // ── Duration summary chip ────────────────────────────────
                if (_durationSummary.isNotEmpty)
                  Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 14, vertical: 10),
                    decoration: BoxDecoration(
                      color: AppTheme.primary.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                      border:
                          Border.all(color: AppTheme.primary.withOpacity(0.3)),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.event_available,
                            size: 16, color: AppTheme.primary.withOpacity(0.8)),
                        const SizedBox(width: 8),
                        Text(
                          _durationSummary,
                          style: TextStyle(
                            color: AppTheme.primary,
                            fontWeight: FontWeight.bold,
                            fontSize: 13,
                          ),
                        ),
                      ],
                    ),
                  ),
                const SizedBox(height: 24),
              ],

              // ── Reason ───────────────────────────────────────────────────
              _sectionLabel('Reason'),
              TextFormField(
                controller: _reasonController,
                maxLines: 4,
                maxLength: 500,
                decoration: const InputDecoration(
                  hintText: 'Describe why you are taking leave...',
                  alignLabelWithHint: true,
                ),
                validator: (val) {
                  if (val == null || val.isEmpty) {
                    return 'Please enter a reason';
                  }
                  if (val.length < 10) {
                    return 'Reason must be at least 10 characters';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 8),

              // ── Attachment (Personal leave only) ─────────────────────────
              if (_selectedType == 'PERSONAL') ...[
                const SizedBox(height: 8),
                _sectionLabel('Attachment (Optional)'),
                OutlinedButton.icon(
                  onPressed: _pickDocument,
                  icon: const Icon(Icons.attach_file),
                  label: Text(_document == null
                      ? 'Attach Document'
                      : 'Change Document'),
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size(double.infinity, 48),
                    side: BorderSide(
                      color: _document == null
                          ? AppTheme.border
                          : AppTheme.primary,
                    ),
                  ),
                ),
                if (_document != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 8),
                    child: Text(
                      'Selected: ${_document!.name}',
                      style: const TextStyle(
                          fontSize: 12, color: AppTheme.textSecondary),
                    ),
                  ),
                const SizedBox(height: 16),
              ],

              const SizedBox(height: 8),

              // ── Submit ───────────────────────────────────────────────────
              PrimaryButton(
                label: 'Submit Request',
                isLoading: isLoading,
                onPressed: _submit,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
