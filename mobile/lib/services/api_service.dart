import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/user.dart';
import 'session_cookie.dart';

typedef Json = Map<String, dynamic>;

class ApiException implements Exception {
  const ApiException(this.message, {this.status});

  final String message;
  final int? status;

  @override
  String toString() => message;
}

class ApiService {
  static const _configuredUrl = String.fromEnvironment('API_BASE_URL');

  // The Android emulator reaches the Mac's loopback via 10.0.2.2.
  static String get baseUrl => resolveBaseUrl(
    _configuredUrl,
    android: Platform.isAndroid,
    debug: kDebugMode,
  );

  static String resolveBaseUrl(
    String value, {
    required bool android,
    required bool debug,
  }) {
    final configured = value.trim().replaceFirst(RegExp(r'/+$'), '');
    if (configured.isEmpty && debug) {
      return 'http://${android ? '10.0.2.2' : '127.0.0.1'}:5000/api';
    }
    final uri = Uri.tryParse(configured);
    if (uri == null ||
        uri.host.isEmpty ||
        uri.userInfo.isNotEmpty ||
        uri.hasQuery ||
        uri.hasFragment ||
        !(uri.scheme == 'https' || (debug && uri.scheme == 'http'))) {
      throw const ApiException(
        'Set API_BASE_URL to the HTTPS address of the Agri System server.',
      );
    }
    return uri.path.endsWith('/api') ? configured : '$configured/api';
  }

  static String get _server => baseUrl.substring(0, baseUrl.length - 4);
  static String avatarUrl(int id) => '$_server/users/avatar/$id';

  // Never send a saved session to a different server when switching builds.
  static String get _cookieKey => 'session_cookie:$baseUrl';
  static final sessionExpired = ValueNotifier<int>(0);

  static Future<Json> _request(
    String path, {
    Json? body,
    http.MultipartFile? file,
    bool startSession = false,
    bool protected = true,
    int timeoutSeconds = 15,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    final key = _cookieKey;
    if (startSession) await prefs.remove(key);
    final cookie = prefs.getString(key);
    // Flask reads the language cookie before the site-wide preference.
    final language = prefs.getString('app_language');
    final cookies = [
      ?cookie,
      if (language == 'km' || language == 'en') 'language=$language',
    ];
    final uri = Uri.parse('$_server$path');
    final http.BaseRequest request;
    if (file != null) {
      request = http.MultipartRequest('POST', uri)..files.add(file);
    } else {
      final jsonRequest = http.Request(body == null ? 'GET' : 'POST', uri);
      jsonRequest.headers['Content-Type'] = 'application/json';
      if (body != null) jsonRequest.bodyBytes = utf8.encode(jsonEncode(body));
      request = jsonRequest;
    }
    request.followRedirects = false;
    request.headers.addAll({
      'Accept': 'application/json',
      'X-Client-Platform': 'flutter',
      if (cookies.isNotEmpty) 'Cookie': cookies.join('; '),
    });

    final client = http.Client();
    final http.Response response;
    try {
      response = await client
          .send(request)
          .then(http.Response.fromStream)
          .timeout(Duration(seconds: timeoutSeconds));
    } on TimeoutException {
      throw const ApiException(
        'The server took too long to respond. Please try again.',
      );
    } on IOException {
      throw const ApiException(
        'Cannot reach the Agri System server. Check your connection.',
      );
    } on http.ClientException {
      throw const ApiException(
        'Cannot reach the Agri System server. Check your connection.',
      );
    } finally {
      client.close();
    }

    final status = response.statusCode;
    final loginRedirect =
        status >= 300 &&
        status < 400 &&
        (response.headers['location'] ?? '')
            .split('?')
            .first
            .endsWith('/login');
    final rotated = sessionCookieHeader(response.headers['set-cookie'] ?? '');
    // Ignore stale responses from a session that has already been replaced.
    if (prefs.getString(key) == cookie) {
      if (protected &&
          (status == 401 || loginRedirect || rotated == 'session=')) {
        await prefs.remove(key);
        sessionExpired.value++;
        throw const ApiException(
          'Your session expired. Please sign in again.',
          status: 401,
        );
      }
      if (rotated == 'session=') {
        await prefs.remove(key);
      } else if (rotated != null && status >= 200 && status < 300) {
        await prefs.setString(key, rotated);
      }
    }

    Object? data;
    try {
      data = jsonDecode(utf8.decode(response.bodyBytes));
    } on FormatException {
      // Proxy errors and web redirects may contain HTML. Never display it.
    }
    if (status < 200 ||
        status >= 300 ||
        data is! Json ||
        data['success'] == false ||
        data['ok'] == false) {
      final detail = data is Json ? data['error'] ?? data['message'] : null;
      final message = switch (status) {
        429 => 'Too many requests. Please wait and try again.',
        413 => 'This upload is too large. Choose a smaller image.',
        >= 500 => 'The server is unavailable. Please try again later.',
        _ when detail is String && detail.isNotEmpty => detail,
        _ => 'Unexpected response from the server (HTTP $status).',
      };
      throw ApiException(message, status: status);
    }
    return data;
  }

  static Future<Json> _result(Future<Json> Function() action) async {
    try {
      return await action();
    } on ApiException catch (e) {
      return {'success': false, 'error': e.message};
    } on FileSystemException {
      return {
        'success': false,
        'error': 'Cannot open this image. Please choose another.',
      };
    }
  }

  static Future<List<Json>> _list(String path, String field) async {
    final items = (await _request(path))[field];
    if (items is! List || items.any((item) => item is! Json)) {
      throw const ApiException('The server returned an invalid list.');
    }
    return items.cast<Json>();
  }

  static Future<Json> login(String username, String password) => _result(
    () => _request(
      '/api/login',
      startSession: true,
      protected: false,
      body: {'username': username, 'password': password},
    ),
  );

  static Future<Json> googleLogin(String idToken) => _result(
    () => _request(
      '/api/google-login',
      startSession: true,
      protected: false,
      body: {'id_token': idToken},
    ),
  );

  static Future<Json> register(
    String email,
    String fullName,
    String password,
  ) => _result(
    () => _request(
      '/api/register',
      startSession: true,
      protected: false,
      body: {'email': email, 'full_name': fullName, 'password': password},
    ),
  );

  static Future<Json> requestPasswordReset(String email) => _result(() async {
    final response = await _request(
      '/api/reset-password',
      protected: false,
      body: {'action': 'send_code', 'email': email},
    );
    // Only report delivery status. Do not expose server diagnostic fields.
    return {'success': response['success'] == true};
  });

  static Future<Json> resetPassword(
    String email,
    String code,
    String password,
  ) => _result(
    () => _request(
      '/api/reset-password',
      protected: false,
      body: {
        'action': 'reset_password',
        'email': email,
        'code': code,
        'password': password,
      },
    ),
  );

  static Future<Json> verifyCode(String code) => _result(
    () => _request('/api/verify-code', protected: false, body: {'code': code}),
  );

  static Future<Json> resendCode() =>
      _result(() => _request('/api/resend-code', protected: false, body: {}));

  static Future<User?> me() async {
    final prefs = await SharedPreferences.getInstance();
    if (!prefs.containsKey(_cookieKey)) return null;
    final data = await _request('/api/me');
    if (data['id'] is! int ||
        data['username'] is! String ||
        data['roles'] is! List) {
      throw const ApiException('The server returned an invalid user profile.');
    }
    return User.fromJson(data);
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    final key = _cookieKey;
    if (!prefs.containsKey(key)) return;
    try {
      await _request(
        '/api/logout',
        body: {},
        protected: false,
        timeoutSeconds: 8,
      );
    } on ApiException {
      // The local sign-out must also work offline.
    } finally {
      await prefs.remove(key);
    }
  }

  static Future<List<Json>> getCrops() => _list('/api/crops', 'crops');

  static Future<List<Json>> getSymptoms(int cropId) =>
      _list('/api/symptoms?crop_id=$cropId', 'symptoms');

  static Future<List<Json>> getHistory({bool latestOnly = false}) =>
      _list(latestOnly ? '/api/history?limit=1' : '/api/history', 'history');

  static Future<Json> diagnose(int cropId, Iterable<String> symptoms) =>
      _request(
        '/api/diagnose',
        body: {'crop_id': cropId, 'symptoms': symptoms.toList()},
      );

  static Future<http.MultipartFile> _image(String field, File file) {
    final type = switch (file.path.split('.').last.toLowerCase()) {
      'jpg' || 'jpeg' => 'jpeg',
      'png' => 'png',
      'webp' => 'webp',
      'gif' => 'gif',
      'heic' => 'heic',
      _ => null,
    };
    return http.MultipartFile.fromPath(
      field,
      file.path,
      contentType: type == null ? null : MediaType('image', type),
    );
  }

  static Future<Json> diagnoseImage(File image) => _result(
    () async => _request(
      '/api/diagnose/image',
      file: await _image('image', image),
      timeoutSeconds: 60,
    ),
  );

  static Future<Json> updateProfileAvatar(File image) => _result(
    () async => _request('/users/avatar', file: await _image('avatar', image)),
  );

  static Future<Json> updateProfileDetails(
    String username,
    String email,
    String password,
  ) => _result(
    () => _request(
      '/api/update-profile',
      body: {'username': username, 'email': email, 'password': password},
    ),
  );

  static Future<Json> getNotifications({
    int page = 1,
    int pageSize = 20,
  }) async {
    final data = await _request(
      '/users/notifications/data?page=$page&per_page=$pageSize',
    );
    if (data['items'] is! List || data['unread_count'] is! int) {
      throw const ApiException('The server returned invalid notifications.');
    }
    return data;
  }

  static Future<bool> markNotificationsSeen(List<int> ids) async {
    if (ids.isEmpty) return true;
    return (await _result(
          () => _request('/users/notifications/seen', body: {'ids': ids}),
        ))['ok'] ==
        true;
  }

  static Future<int> getUnreadNotificationsCount() async =>
      (await getNotifications(pageSize: 1))['unread_count'] as int;

  static Future<List<Json>> getLoginActivity() =>
      _list('/api/login-activity', 'activities');

  static Future<bool> revokeLoginActivity(String activityId) async =>
      (await _result(
        () => _request(
          '/api/login-activity/revoke',
          body: {'activity_id': activityId},
        ),
      ))['ok'] ==
      true;

  static Future<bool> revokeOtherLoginActivities() async =>
      (await _result(
        () => _request('/api/login-activity/revoke-others', body: {}),
      ))['ok'] ==
      true;

  static Future<bool> toggle2FA(bool enabled) async =>
      (await _result(
        () => _request('/api/2fa/toggle', body: {'enabled': enabled}),
      ))['two_factor_enabled'] ==
      enabled;

  static Future<String> sendChatMessage(String message) async {
    final result = await _request(
      '/api/chat/ask',
      body: {'message': message},
      timeoutSeconds: 90,
    );
    final reply = result['reply'];
    if (reply is! String || reply.trim().isEmpty) {
      throw const ApiException('No reply was received. Please try again.');
    }
    return reply;
  }

  static Future<bool> submitSupportRequest(String message) async =>
      (await _result(
        () => _request(
          '/assistant/support',
          body: {'message': message, 'page': 'mobile-help-center'},
        ),
      ))['ok'] ==
      true;
}
