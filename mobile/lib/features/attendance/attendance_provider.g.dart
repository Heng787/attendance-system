
part of 'attendance_provider.dart';

String _$attendanceNotifierHash() =>
    r'1ad32714408bee9bacb6f2ced0dc581359f05ff6';

/// See also [AttendanceNotifier].
@ProviderFor(AttendanceNotifier)
final attendanceNotifierProvider = AutoDisposeAsyncNotifierProvider<
    AttendanceNotifier, AttendanceState>.internal(
  AttendanceNotifier.new,
  name: r'attendanceNotifierProvider',
  debugGetCreateSourceHash: const bool.fromEnvironment('dart.vm.product')
      ? null
      : _$attendanceNotifierHash,
  dependencies: null,
  allTransitiveDependencies: null,
);

typedef _$AttendanceNotifier = AutoDisposeAsyncNotifier<AttendanceState>;
