import 'dart:async';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'package:geolocator/geolocator.dart';
import 'home_service.dart';
import '../../models/models.dart';
import '../../core/local_storage.dart';
import '../../shared/utils/permission_utils.dart';

part 'home_provider.g.dart';

class HomeState {
  final bool isCheckedIn;
  final DateTime? checkInTime;
  final DateTime? checkOutTime;
  final String status;
  final bool geofenceViolation;
  final bool isLoading;
  final String? error;
  final AttendanceLog? todayLog;

  HomeState({
    this.isCheckedIn = false,
    this.checkInTime,
    this.checkOutTime,
    this.status = 'ABSENT',
    this.geofenceViolation = false,
    this.isLoading = false,
    this.error,
    this.todayLog,
  });

  HomeState copyWith({
    bool? isCheckedIn,
    DateTime? checkInTime,
    DateTime? checkOutTime,
    String? status,
    bool? geofenceViolation,
    bool? isLoading,
    String? error,
    AttendanceLog? todayLog,
  }) {
    return HomeState(
      isCheckedIn: isCheckedIn ?? this.isCheckedIn,
      checkInTime: checkInTime ?? this.checkInTime,
      checkOutTime: checkOutTime ?? this.checkOutTime,
      status: status ?? this.status,
      geofenceViolation: geofenceViolation ?? this.geofenceViolation,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      todayLog: todayLog ?? this.todayLog,
    );
  }
}

@riverpod
class HomeNotifier extends _$HomeNotifier {
  @override
  FutureOr<HomeState> build() async {
    return _loadStatus();
  }

  Future<HomeState> _loadStatus() async {
    // 💡 FIXED HERE: Changed 'getUser()' to 'getUserInfo()' to match your local_storage.dart file
    final userData = await LocalStorage.getUserInfo();
    final userId = userData['userId'];
    if (userId == null) return HomeState(error: 'User not found');

    try {
      final log = await homeService.getTodayStatus(userId);
      if (log != null) {
        return HomeState(
          isCheckedIn: log.checkIn != null && log.checkOut == null,
          checkInTime: log.checkIn?.time,
          checkOutTime: log.checkOut?.time,
          status: log.status,
          geofenceViolation: log.geofenceViolation,
          todayLog: log,
        );
      }
      return HomeState();
    } catch (e) {
      return HomeState(error: e.toString());
    }
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() => _loadStatus());
  }

  Future<bool> performCheckIn({String method = 'TAP', String? qrToken}) async {
    final current = state.value;
    if (current == null) return false;

    state = AsyncValue.data(current.copyWith(isLoading: true));

    try {
      final hasPermission = await PermissionUtils.requestGPS();
      if (!hasPermission) {
        state = AsyncValue.data(
          current.copyWith(isLoading: false, error: 'GPS permission required'),
        );
        return false;
      }

      final position = await Geolocator.getCurrentPosition();
      final log = await homeService.checkIn(
        lat: position.latitude,
        lng: position.longitude,
        method: method,
        qrToken: qrToken,
      );

      state = AsyncValue.data(
        HomeState(
          isCheckedIn: true,
          checkInTime: log.checkIn?.time,
          status: log.status,
          geofenceViolation: log.geofenceViolation,
          todayLog: log,
        ),
      );
      return true;
    } catch (e) {
      state = AsyncValue.data(
        current.copyWith(isLoading: false, error: e.toString()),
      );
      return false;
    }
  }

  Future<bool> performCheckOut() async {
    final current = state.value;
    if (current == null) return false;

    state = AsyncValue.data(current.copyWith(isLoading: true));

    try {
      final hasPermission = await PermissionUtils.requestGPS();
      if (!hasPermission) {
        state = AsyncValue.data(
          current.copyWith(isLoading: false, error: 'GPS permission required'),
        );
        return false;
      }

      final position = await Geolocator.getCurrentPosition();
      final log = await homeService.checkOut(
        lat: position.latitude,
        lng: position.longitude,
      );

      state = AsyncValue.data(
        HomeState(
          isCheckedIn: false,
          checkInTime: log.checkIn?.time,
          checkOutTime: log.checkOut?.time,
          status: log.status,
          geofenceViolation: log.geofenceViolation,
          todayLog: log,
        ),
      );
      return true;
    } catch (e) {
      state = AsyncValue.data(
        current.copyWith(isLoading: false, error: e.toString()),
      );
      return false;
    }
  }
}
