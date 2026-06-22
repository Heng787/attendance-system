// Feature: Data Models
// Purpose: PODO classes with fromJson factories for API data mapping
// Depends on: intl (for date parsing)

class Employee {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String role;
  final String? departmentId;
  final String? departmentName;
  final List<Shift> shifts;
  final List<GeofenceZone> geofenceZones;
  final bool isActive;
  final DateTime createdAt;

  Employee({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    required this.role,
    this.departmentId,
    this.departmentName,
    required this.shifts,
    required this.geofenceZones,
    required this.isActive,
    required this.createdAt,
  });

  factory Employee.fromJson(Map<String, dynamic> json) {
    var shiftList = json['shifts'] as List? ?? [];
    List<Shift> parsedShifts = shiftList.map((s) => Shift.fromJson(s)).toList();

    var zoneList = json['geofenceZones'] as List? ?? [];
    List<GeofenceZone> parsedZones =
        zoneList.map((z) => GeofenceZone.fromJson(z)).toList();

    return Employee(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      phone: json['phone'] ?? '',
      role: json['role'] ?? '',
      departmentId: json['department']?['_id'],
      departmentName: json['department']?['name'],
      shifts: parsedShifts,
      geofenceZones: parsedZones,
      isActive: json['isActive'] ?? true,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt']).toLocal()
          : DateTime.now(),
    );
  }

  get shiftId => null;

  get shiftStart => null;

  Object? get shiftEnd => null;

  Object? get shiftName => null;
}

class Shift {
  final String id;
  final String name;
  final String startTime;
  final String endTime;
  final List<String> days;

  Shift({
    required this.id,
    required this.name,
    required this.startTime,
    required this.endTime,
    required this.days,
  });

  factory Shift.fromJson(Map<String, dynamic> json) {
    return Shift(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      startTime: json['startTime'] ?? '',
      endTime: json['endTime'] ?? '',
      days: List<String>.from(json['days'] ?? []),
    );
  }
}

class GeofenceZone {
  final String id;
  final String name;
  final double lat;
  final double lng;
  final double radius;

  GeofenceZone({
    required this.id,
    required this.name,
    required this.lat,
    required this.lng,
    required this.radius,
  });

  factory GeofenceZone.fromJson(Map<String, dynamic> json) {
    return GeofenceZone(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      lat: (json['center']?['lat'] as num?)?.toDouble() ?? 0.0,
      lng: (json['center']?['lng'] as num?)?.toDouble() ?? 0.0,
      radius: (json['radiusMeters'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

class AttendanceLog {
  final String id;
  final String employeeId;
  final String status;
  final DateTime date;
  final CheckInOut? checkIn;
  final CheckInOut? checkOut;
  final bool geofenceViolation;
  final int overtimeMinutes;
  final String? note;

  AttendanceLog({
    required this.id,
    required this.employeeId,
    required this.status,
    required this.date,
    this.checkIn,
    this.checkOut,
    required this.geofenceViolation,
    required this.overtimeMinutes,
    this.note,
  });

  factory AttendanceLog.fromJson(Map<String, dynamic> json) {
    String parsedEmployeeId = '';
    if (json['employeeId'] != null) {
      parsedEmployeeId = json['employeeId'] is String
          ? json['employeeId']
          : (json['employeeId']['_id'] ?? '');
    }

    return AttendanceLog(
      id: json['_id'] ?? '',
      employeeId: parsedEmployeeId,
      status: json['status'] ?? 'ABSENT',
      date: json['date'] != null
          ? DateTime.parse(json['date']).toLocal()
          : DateTime.now(),
      checkIn:
          json['checkIn'] != null ? CheckInOut.fromJson(json['checkIn']) : null,
      checkOut: json['checkOut'] != null
          ? CheckInOut.fromJson(json['checkOut'])
          : null,
      geofenceViolation: json['geofenceViolation'] ?? false,
      overtimeMinutes: json['overtimeMinutes'] ?? 0,
      note: json['note'],
    );
  }
}

class CheckInOut {
  final DateTime time;
  final double lat;
  final double lng;
  final String method;

  CheckInOut({
    required this.time,
    required this.lat,
    required this.lng,
    required this.method,
  });

  factory CheckInOut.fromJson(Map<String, dynamic> json) {
    return CheckInOut(
      time: json['time'] != null
          ? DateTime.parse(json['time']).toLocal()
          : DateTime.now(),
      lat: json['lat'] != null ? (json['lat'] as num).toDouble() : 0.0,
      lng: json['lng'] != null ? (json['lng'] as num).toDouble() : 0.0,
      method: json['method'] ?? 'TAP',
    );
  }
}

class LeaveRequest {
  final String id;
  final String employeeId;
  final String type;
  final String status;
  final DateTime startDate;
  final DateTime endDate;
  final double totalDays;
  final String session;
  final String? customHoursStart; // "HH:mm", null unless CUSTOM_HOURS*
  final String? customHoursEnd; // "HH:mm", null unless CUSTOM_HOURS*
  final String reason;
  final String? documentUrl;
  final String? reviewNote;
  final DateTime createdAt;

  LeaveRequest({
    required this.id,
    required this.employeeId,
    required this.type,
    required this.status,
    required this.startDate,
    required this.endDate,
    required this.totalDays,
    required this.session,
    this.customHoursStart,
    this.customHoursEnd,
    required this.reason,
    this.documentUrl,
    this.reviewNote,
    required this.createdAt,
  });

  factory LeaveRequest.fromJson(Map<String, dynamic> json) {
    String parsedEmployeeId = '';
    if (json['employeeId'] != null) {
      parsedEmployeeId = json['employeeId'] is String
          ? json['employeeId']
          : (json['employeeId']['_id'] ?? '');
    }

    return LeaveRequest(
      id: json['_id'] ?? '',
      employeeId: parsedEmployeeId,
      type: json['type'] ?? '',
      status: json['status'] ?? 'PENDING',
      startDate: json['startDate'] != null
          ? DateTime.parse(json['startDate']).toLocal()
          : DateTime.now(),
      endDate: json['endDate'] != null
          ? DateTime.parse(json['endDate']).toLocal()
          : DateTime.now(),
      totalDays: (json['totalDays'] as num?)?.toDouble() ?? 1.0,
      session: json['session'] ?? 'FULL_DAY',
      customHoursStart: json['customHours']?['startTime'],
      customHoursEnd: json['customHours']?['endTime'],
      reason: json['reason'] ?? '',
      documentUrl: json['documentUrl'],
      reviewNote: json['reviewNote'],
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt']).toLocal()
          : DateTime.now(),
    );
  }
}

class LeaveBalance {
  final String id;
  final String employeeId;
  final String type;
  final int year;
  final double allocated;
  final double used;

  double get remaining => allocated - used;

  LeaveBalance({
    required this.id,
    required this.employeeId,
    required this.type,
    required this.year,
    required this.allocated,
    required this.used,
  });

  factory LeaveBalance.fromJson(Map<String, dynamic> json) {
    return LeaveBalance(
      id: json['_id'] ?? '',
      employeeId: json['employeeId'] ?? '',
      type: json['type'] ?? '',
      year: json['year'] ?? DateTime.now().year,
      allocated: (json['allocated'] as num?)?.toDouble() ?? 0.0,
      used: (json['used'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

class OvertimeRequest {
  final String id;
  final String employeeId;
  final String attendanceLogId;
  final String status;
  final int overtimeMinutes;
  final DateTime createdAt;

  OvertimeRequest({
    required this.id,
    required this.employeeId,
    required this.attendanceLogId,
    required this.status,
    required this.overtimeMinutes,
    required this.createdAt,
  });

  factory OvertimeRequest.fromJson(Map<String, dynamic> json) {
    return OvertimeRequest(
      id: json['_id'] ?? '',
      employeeId: json['employeeId'] ?? '',
      attendanceLogId: json['attendanceLogId'] ?? '',
      status: json['status'] ?? 'PENDING',
      overtimeMinutes: json['overtimeMinutes'] ?? 0,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt']).toLocal()
          : DateTime.now(),
    );
  }
}

class AppNotification {
  final String title;
  final String body;
  final String type;
  final DateTime createdAt;
  final bool isRead;

  AppNotification({
    required this.title,
    required this.body,
    required this.type,
    required this.createdAt,
    required this.isRead,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      title: json['title'] ?? '',
      body: json['body'] ?? '',
      type: json['type'] ?? 'INFO',
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt']).toLocal()
          : DateTime.now(),
      isRead: json['isRead'] ?? false,
    );
  }
}
