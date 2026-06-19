// Feature: Exceptions
// Purpose: Custom exception classes for the application
// Depends on: None

class AppException implements Exception {
  final String message;
  final int? statusCode;

  AppException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

class NetworkException extends AppException {
  NetworkException(
      {String message =
          'Server connection failed. Check if backend is running and IP is correct.',
      int? statusCode})
      : super(message, statusCode: statusCode);
}

class AuthException extends AppException {
  AuthException({String message = 'Unauthorized', int? statusCode})
      : super(message, statusCode: statusCode);
}

class ForbiddenException extends AppException {
  ForbiddenException({String message = 'Access forbidden', int? statusCode})
      : super(message, statusCode: statusCode);
}

class GeofenceException extends AppException {
  GeofenceException({String message = 'Outside work zone', int? statusCode})
      : super(message, statusCode: statusCode);
}

class ValidationException extends AppException {
  final Map<String, String> fieldErrors;

  ValidationException(
    this.fieldErrors, {
    String message = 'Validation failed',
    int? statusCode,
  }) : super(message, statusCode: statusCode);
}
