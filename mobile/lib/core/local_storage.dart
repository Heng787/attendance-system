// Feature: Local Storage
// Purpose: Wrapper for flutter_secure_storage to handle tokens and user data
// Depends on: flutter_secure_storage, core/constants.dart

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'constants.dart';

class LocalStorage {
  static const _storage = FlutterSecureStorage(
    aOptions: AndroidOptions(encryptedSharedPreferences: true),
  );

  static Future<void> saveTokens(String access, String refresh) async {
    await _storage.write(key: kAccessTokenKey, value: access);
    await _storage.write(key: kRefreshTokenKey, value: refresh);
  }

  static Future<String?> getAccessToken() async {
    return await _storage.read(key: kAccessTokenKey);
  }

  static Future<String?> getRefreshToken() async {
    return await _storage.read(key: kRefreshTokenKey);
  }

  static Future<void> saveUser({
    required String userId,
    required String role,
    required String email,
  }) async {
    await _storage.write(key: kUserIdKey, value: userId);
    await _storage.write(key: kUserRoleKey, value: role);
    await _storage.write(key: 'user_email', value: email);
  }

  static Future<Map<String, String?>> getUser() async {
    return {
      'userId': await _storage.read(key: kUserIdKey),
      'role': await _storage.read(key: kUserRoleKey),
      'email': await _storage.read(key: 'user_email'),
    };
  }

  static Future<void> clearAll() async {
    await _storage.deleteAll();
  }
}
