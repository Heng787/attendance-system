// Feature: Leave Provider
// Purpose: State management for leave balances and requests
// Depends on: riverpod, leave_service.dart

import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'leave_service.dart';
import '../../models/models.dart';

part 'leave_provider.g.dart';

class LeaveState {
  final List<LeaveBalance> balances;
  final List<LeaveRequest> requests;
  final bool isLoading;
  final String? error;

  LeaveState({
    this.balances = const [],
    this.requests = const [],
    this.isLoading = false,
    this.error,
  });

  LeaveState copyWith({
    List<LeaveBalance>? balances,
    List<LeaveRequest>? requests,
    bool? isLoading,
    String? error,
  }) {
    return LeaveState(
      balances: balances ?? this.balances,
      requests: requests ?? this.requests,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

@riverpod
class LeaveNotifier extends _$LeaveNotifier {
  @override
  FutureOr<LeaveState> build() async {
    return _loadData();
  }

  Future<LeaveState> _loadData() async {
    try {
      final balances = await leaveService.getMyBalances();
      final requests = await leaveService.getMyRequests();
      return LeaveState(balances: balances, requests: requests);
    } catch (e) {
      throw e.toString();
    }
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() => _loadData());
  }

  Future<void> cancelRequest(String id) async {
    try {
      await leaveService.cancelRequest(id);
      refresh();
    } catch (e) {
      // Handle error
    }
  }

  Future<void> submitRequest({
    required String type,
    required DateTime startDate,
    required DateTime endDate,
    required String reason,
    String? documentUrl,
  }) async {
    state = const AsyncValue.loading();
    try {
      await leaveService.submitRequest(
        type: type,
        startDate: startDate,
        endDate: endDate,
        reason: reason,
        documentUrl: documentUrl,
      );
      refresh();
    } catch (e) {
      state = AsyncValue.error(e, StackTrace.current);
    }
  }
}
