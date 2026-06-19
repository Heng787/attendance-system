// Feature: Core Utilities
// Purpose: Encrypted local key-value storage wrapper
// Depends on: flutter_secure_storage, constants.dart

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:attendance_mobile/core/constants.dart';

class LocalStorage {
  static const _storage = FlutterSecureStorage();

  // Save Tokens
  static Future<void> saveTokens(
      {required String access, required String refresh}) async {
    await _storage.write(key: kAccessTokenKey, value: access);
    await _storage.write(key: kRefreshTokenKey, value: refresh);
  }

  // Get Access Token (Safe Nullable String)
  static Future<String?> getAccessToken() async {
    return await _storage.read(key: kAccessTokenKey);
  }

  // Get Refresh Token (Safe Nullable String)
  static Future<String?> getRefreshToken() async {
    return await _storage.read(key: kRefreshTokenKey);
  }

  // Save User Info Details
  static Future<void> saveUserInfo(
      {required String userId, required String role}) async {
    await _storage.write(key: kUserIdKey, value: userId);
    await _storage.write(key: kUserRoleKey, value: role);
  }

  // Get User Info Map
  static Future<Map<String, String?>> getUserInfo() async {
    return {
      'userId': await _storage.read(key: kUserIdKey),
      'role': await _storage.read(key: kUserRoleKey),
    };
  }

  // Wipe storage clean on user logout
  static Future<void> clearAll() async {
    await _storage.deleteAll();
  }
}
