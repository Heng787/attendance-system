// Feature: API Client
// Purpose: Dio instance configuration with interceptors for JWT and error handling
// Depends on: dio, core/constants.dart, core/local_storage.dart, core/exceptions.dart
import 'package:attendance_mobile/core/constants.dart';
import 'package:dio/dio.dart';

import 'local_storage.dart';
import 'exceptions.dart';

final apiClient = _createDio();

Dio _createDio() {
  final dio = Dio(
    BaseOptions(
      baseUrl: kBaseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await LocalStorage.getAccessToken();
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onError: (DioException e, handler) async {
        if (e.response?.statusCode == 401) {
          final refreshToken = await LocalStorage.getRefreshToken();
          if (refreshToken != null) {
            try {
              final refreshResponse = await Dio(
                BaseOptions(baseUrl: kBaseUrl),
              ).post('/auth/refresh', data: {'refreshToken': refreshToken});

              if (refreshResponse.statusCode == 200) {
                final newAccess = refreshResponse.data['accessToken'];
                final newRefresh = refreshResponse.data['refreshToken'];

                // 💡 FIXED HERE: Changed positional arguments to named parameters
                await LocalStorage.saveTokens(
                    access: newAccess, refresh: newRefresh);

                // Retry original request
                e.requestOptions.headers['Authorization'] = 'Bearer $newAccess';
                final response = await dio.fetch(e.requestOptions);
                return handler.resolve(response);
              }
            } catch (refreshError) {
              await LocalStorage.clearAll();
              return handler.reject(
                DioException(
                  requestOptions: e.requestOptions,
                  error: AuthException(),
                ),
              );
            }
          } else {
            await LocalStorage.clearAll();
            return handler.reject(
              DioException(
                requestOptions: e.requestOptions,
                error: AuthException(),
              ),
            );
          }
        }

        if (e.response?.statusCode == 403) {
          return handler.reject(
            DioException(
              requestOptions: e.requestOptions,
              error: ForbiddenException(),
            ),
          );
        }

        if (e.type == DioExceptionType.connectionError ||
            e.type == DioExceptionType.connectionTimeout) {
          return handler.reject(
            DioException(
              requestOptions: e.requestOptions,
              error: NetworkException(
                  message:
                      'Connection Error: ${e.message ?? e.error ?? "Unknown"}'),
            ),
          );
        }

        final message =
            e.response?.data?['message'] ?? 'An unexpected error occurred';
        return handler.reject(
          DioException(
            requestOptions: e.requestOptions,
            error: AppException(message, statusCode: e.response?.statusCode),
          ),
        );
      },
    ),
  );

  return dio;
}
