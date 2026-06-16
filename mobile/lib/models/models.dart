// Feature: Data Models
// Purpose: PODO classes with fromJson factories for API data mapping
// Depends on: intl (for date parsing)

import 'package:intl/intl.dart';

class Employee {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String role;
  final String? departmentId;
  final String? departmentName;
  final String? shiftId;
  final String? shiftName;
  final String? shiftStart;
  final String? shiftEnd;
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
    this.shiftId,
    this.shiftName,
    this.shiftStart,
    this.shiftEnd,
    required this.isActive,
    required this.createdAt,
  });

  factory Employee.fromJson(Map<String, dynamic> json) {
    return Employee(
      id: json['_id'],
      name: json['name'],
      email: json['email'],
      phone: json['phone'] ?? '',
      role: json['role'],
      departmentId: json['departmentId']?['_id'],
      departmentName: json['departmentId']?['name'],
      shiftId: json['shiftId']?['_id'],
      shiftName: json['shiftId']?['name'],
      shiftStart: json['shiftId']?['startTime'],
      shiftEnd: json['shiftId']?['endTime'],
      isActive: json['isActive'] ?? true,
      createdAt: DateTime.parse(json['createdAt']).toLocal(),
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
    return AttendanceLog(
      id: json['_id'],
      employeeId: json['employeeId'] is String
          ? json['employeeId']
          : json['employeeId']['_id'],
      status: json['status'],
      date: DateTime.parse(json['date']).toLocal(),
      checkIn: json['checkIn'] != null
          ? CheckInOut.fromJson(json['checkIn'])
          : null,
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
      time: DateTime.parse(json['time']).toLocal(),
      lat: (json['lat'] as num).toDouble(),
      lng: (json['lng'] as num).toDouble(),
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
  final int totalDays;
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
    required this.reason,
    this.documentUrl,
    this.reviewNote,
    required this.createdAt,
  });

  factory LeaveRequest.fromJson(Map<String, dynamic> json) {
    return LeaveRequest(
      id: json['_id'],
      employeeId: json['employeeId'] is String
          ? json['employeeId']
          : json['employeeId']['_id'],
      type: json['type'],
      status: json['status'],
      startDate: DateTime.parse(json['startDate']).toLocal(),
      endDate: DateTime.parse(json['endDate']).toLocal(),
      totalDays: json['totalDays'],
      reason: json['reason'],
      documentUrl: json['documentUrl'],
      reviewNote: json['reviewNote'],
      createdAt: DateTime.parse(json['createdAt']).toLocal(),
    );
  }
}

class LeaveBalance {
  final String id;
  final String employeeId;
  final String type;
  final int year;
  final int allocated;
  final int used;

  int get remaining => allocated - used;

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
      id: json['_id'],
      employeeId: json['employeeId'],
      type: json['type'],
      year: json['year'],
      allocated: json['allocated'],
      used: json['used'],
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
      id: json['_id'],
      employeeId: json['employeeId'],
      attendanceLogId: json['attendanceLogId'],
      status: json['status'],
      overtimeMinutes: json['overtimeMinutes'],
      createdAt: DateTime.parse(json['createdAt']).toLocal(),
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
      title: json['title'],
      body: json['body'],
      type: json['type'],
      createdAt: DateTime.parse(json['createdAt']).toLocal(),
      isRead: json['isRead'] ?? false,
    );
  }
}
