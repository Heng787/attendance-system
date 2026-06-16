// Feature: Leave Request Screen
// Purpose: Form to submit a new leave request
// Depends on: flutter/material.dart, flutter_riverpod, leave_provider.dart, shared/widgets/primary_button.dart

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'leave_provider.dart';
import '../../shared/widgets/primary_button.dart';
import '../../shared/utils/date_utils.dart';
import '../../core/theme.dart';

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
  final _reasonController = TextEditingController();
  XFile? _document;

  @override
  void dispose() {
    _reasonController.dispose();
    super.dispose();
  }

  int get _workingDays {
    if (_startDate == null || _endDate == null) return 0;
    return calcWorkingDays(_startDate!, _endDate!);
  }

  Future<void> _pickDate(bool isStart) async {
    final date = await showDatePicker(
      context: context,
      initialDate: isStart
          ? DateTime.now().add(const Duration(days: 1))
          : (_startDate ?? DateTime.now()),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );

    if (date != null) {
      setState(() {
        if (isStart) {
          _startDate = date;
          if (_endDate != null && _endDate!.isBefore(_startDate!)) {
            _endDate = _startDate;
          }
        } else {
          _endDate = date;
        }
      });
    }
  }

  Future<void> _pickDocument() async {
    final picker = ImagePicker();
    final file = await picker.pickImage(source: ImageSource.gallery);
    if (file != null) {
      setState(() {
        _document = file;
      });
    }
  }

  void _submit() async {
    if (_formKey.currentState!.validate() &&
        _startDate != null &&
        _endDate != null) {
      // Check balance
      final state = ref.read(leaveNotifierProvider).value;
      if (state != null) {
        final balance = state.balances.firstWhere(
          (b) => b.type == _selectedType,
          orElse: () => throw 'Balance not found',
        );
        if (_workingDays > balance.remaining) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Insufficient leave balance')),
          );
          return;
        }
      }

      await ref.read(leaveNotifierProvider.notifier).submitRequest(
            type: _selectedType,
            startDate: _startDate!,
            endDate: _endDate!,
            reason: _reasonController.text.trim(),
            documentUrl: _document?.name, // Placeholder
          );

      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Leave request submitted successfully')),
        );
      }
    }
  }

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
              // Type Selector
              const Text(
                'Leave Type',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 12),
              Row(
                children: ['ANNUAL', 'PERSONAL', 'NON_PERSONAL'].map((type) {
                  final isSelected = _selectedType == type;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(type.replaceAll('_', ' ')),
                      selected: isSelected,
                      onSelected: (val) => setState(() => _selectedType = type),
                      selectedColor: AppTheme.primary,
                      labelStyle: TextStyle(
                        color:
                            isSelected ? Colors.white : AppTheme.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 24),

              // Dates
              Row(
                children: [
                  Expanded(
                    child: _buildDatePicker(
                      'Start Date',
                      _startDate,
                      () => _pickDate(true),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: _buildDatePicker(
                      'End Date',
                      _endDate,
                      () => _pickDate(false),
                    ),
                  ),
                ],
              ),
              if (_workingDays > 0) ...[
                const SizedBox(height: 8),
                Text(
                  '$_workingDays working days',
                  style: const TextStyle(
                    color: AppTheme.primary,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
              const SizedBox(height: 24),

              // Reason
              const Text(
                'Reason',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              TextFormField(
                controller: _reasonController,
                maxLines: 4,
                maxLength: 500,
                decoration: const InputDecoration(
                  hintText: 'Describe why you are taking leave...',
                  alignLabelWithHint: true,
                ),
                validator: (val) {
                  if (val == null || val.isEmpty)
                    return 'Please enter a reason';
                  if (val.length < 10)
                    return 'Reason must be at least 10 characters';
                  return null;
                },
              ),
              const SizedBox(height: 16),

              // Document
              if (_selectedType == 'PERSONAL') ...[
                const Text(
                  'Attachment (Required for Personal Leave)',
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                OutlinedButton.icon(
                  onPressed: _pickDocument,
                  icon: const Icon(Icons.attach_file),
                  label: Text(
                    _document == null ? 'Attach Document' : 'Change Document',
                  ),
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
                        fontSize: 12,
                        color: AppTheme.textSecondary,
                      ),
                    ),
                  ),
                const SizedBox(height: 24),
              ],

              // Submit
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

  Widget _buildDatePicker(String label, DateTime? date, VoidCallback onTap) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
        ),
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
                  ),
                ),
                const Icon(
                  Icons.calendar_today,
                  size: 16,
                  color: AppTheme.textSecondary,
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
