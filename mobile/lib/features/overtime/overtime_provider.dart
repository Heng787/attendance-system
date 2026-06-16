// Feature: Overtime Provider
// Purpose: State management for overtime records
// Depends on: riverpod, overtime_service.dart

import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'overtime_service.dart';
import '../../models/models.dart';

part 'overtime_provider.g.dart';

@riverpod
class OvertimeNotifier extends _$OvertimeNotifier {
  @override
  FutureOr<List<OvertimeRequest>> build() async {
    return await overtimeService.getMyOvertime();
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() => overtimeService.getMyOvertime());
  }
}
