import 'dart:convert';

import 'package:agri_system_app/models/crop.dart';
import 'package:agri_system_app/providers/auth_provider.dart';
import 'package:agri_system_app/services/api_service.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

http.Response jsonResponse(Json data, {int status = 200, String? cookie}) =>
    http.Response.bytes(
      utf8.encode(jsonEncode(data)),
      status,
      headers: {'content-type': 'application/json', 'set-cookie': ?cookie},
    );

Future<void> withApi(
  http.Response Function(http.Request) handle,
  Future<void> Function() run,
) => http.runWithClient(run, () => MockClient((req) async => handle(req)));

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('chooses emulator loopback and supports a mounted HTTPS API', () {
    String resolve(String value, {bool android = false, bool debug = true}) =>
        ApiService.resolveBaseUrl(value, android: android, debug: debug);
    expect(resolve(''), 'http://127.0.0.1:5000/api');
    expect(resolve('', android: true), 'http://10.0.2.2:5000/api');
    expect(
      resolve('https://api.example.org/app/api/'),
      'https://api.example.org/app/api',
    );
    expect(
      resolve('https://api.example.org', debug: false),
      'https://api.example.org/api',
    );
    for (final url in [
      '',
      'http://example.org',
      'https://user@example.org',
      'https://example.org?q=1',
    ]) {
      expect(() => resolve(url, debug: false), throwsA(isA<ApiException>()));
    }
  });

  test(
    'keeps verification cookies, restores farmer access and clears revocations',
    () async {
      final auth = AuthProvider();
      addTearDown(auth.dispose);
      await withApi(
        (req) {
          expect(req.headers['X-Client-Platform'], 'flutter');
          expect(req.followRedirects, false);
          switch (req.url.path) {
            case '/api/login':
              expect(req.headers['cookie'], isNull);
              expect(jsonDecode(req.body)['password'], ' pass ');
              return jsonResponse({
                'success': true,
                'requires_2fa': true,
              }, cookie: 'session=pending; HttpOnly');
            case '/api/verify-code':
              expect(req.headers['cookie'], 'session=pending');
              return jsonResponse(
                {'success': true},
                cookie:
                    'remember_token=; Expires=Thu, 01 Jan 1970 00:00:00 GMT, session=active; Path=/',
              );
            case '/api/me':
              expect(req.headers['cookie'], 'session=active');
              return jsonResponse({
                'id': 7,
                'username': 'សុខ',
                'roles': ['grower'],
                'farmer_access': true,
              });
            case '/api/history':
              return jsonResponse({
                'error': 'Revoked',
                'code': 'session_revoked',
              }, status: 401);
            default:
              fail('Unexpected path ${req.url.path}');
          }
        },
        () async {
          final login = await auth.login('farmer', ' pass ');
          expect(login['requires_2fa'], isTrue);
          expect(auth.isAuthenticated, isFalse);
          await auth.verifyCode('123456');
          expect(auth.user?.username, 'សុខ');
          await auth.checkAuthStatus();
          expect(auth.isAuthenticated, isTrue);
          await expectLater(
            ApiService.getHistory(),
            throwsA(isA<ApiException>()),
          );
          expect(auth.isAuthenticated, isFalse);
          expect(await ApiService.me(), isNull);
        },
      );
    },
  );

  test(
    'login and profile errors preserve the server validation message',
    () async {
      await withApi(
        (req) => jsonResponse({
          'error': 'Invalid username or password',
        }, status: 401),
        () async {
          final login = await ApiService.login('name', 'wrong');
          expect(login['success'], isFalse);
          expect(login['error'], 'Invalid username or password');
        },
      );
    },
  );

  test('a failed data request does not look like an empty database', () async {
    for (final response in [
      http.Response('<html>Sign in</html>', 200),
      http.Response(
        '',
        302,
        headers: {'location': '/auth/login?next=/api/crops'},
      ),
      jsonResponse({'crops': 'invalid'}),
      jsonResponse({'error': 'internal error'}, status: 500),
    ]) {
      await withApi((req) => response, () async {
        await expectLater(ApiService.getCrops(), throwsA(isA<ApiException>()));
      });
    }
  });

  test(
    'submits the original symptom names and reads the returned history',
    () async {
      SharedPreferences.setMockInitialValues({
        'app_language': 'km',
        'session_cookie': 'session=unscoped',
      });
      await withApi(
        (req) {
          expect(req.headers['cookie'], 'language=km');
          switch (req.url.path) {
            case '/api/crops':
              return jsonResponse({
                'crops': [
                  {'id': 3, 'name': 'Rice', 'name_kh': 'ស្រូវ'},
                ],
              });
            case '/api/symptoms':
              expect(req.url.query, 'crop_id=3');
              return jsonResponse({
                'symptoms': [
                  {'name': 'Spots', 'name_kh': 'ចំណុច'},
                ],
              });
            case '/api/diagnose':
              expect(jsonDecode(req.body), {
                'crop_id': 3,
                'symptoms': ['Spots'],
              });
              return jsonResponse({'success': true, 'diagnosis_id': 42});
            case '/api/history':
              expect(req.url.query, 'limit=1');
              return jsonResponse({
                'history': [
                  {'id': 42, 'crop': 'Rice'},
                ],
              });
            default:
              fail('Unexpected path ${req.url.path}');
          }
        },
        () async {
          final crop = Crop.fromJson(
            (await ApiService.getCrops()).single,
            khmer: true,
          );
          expect(crop.name, 'ស្រូវ');
          final symptoms = await ApiService.getSymptoms(crop.id);
          final result = await ApiService.diagnose(crop.id, [
            symptoms.single['name'],
          ]);
          final history = await ApiService.getHistory(latestOnly: true);
          expect(history.single['id'], result['diagnosis_id']);
        },
      );
    },
  );

  test('notification badge uses the server total across all pages', () async {
    await withApi(
      (req) {
        expect(req.url.path, '/users/notifications/data');
        return jsonResponse({
          'ok': true,
          'items': [],
          'unread_count': 27,
          'next_page': 2,
        });
      },
      () async {
        expect(await ApiService.getUnreadNotificationsCount(), 27);
      },
    );
  });

  test(
    'refuses restored profiles outside the farmer portal and signs out',
    () async {
      SharedPreferences.setMockInitialValues({
        'session_cookie:${ApiService.baseUrl}': 'session=other',
      });
      final auth = AuthProvider();
      addTearDown(auth.dispose);
      await withApi(
        (req) {
          if (req.url.path == '/api/logout') {
            return jsonResponse({'success': true});
          }
          return jsonResponse({
            'id': 2,
            'username': 'expert',
            'roles': ['expert'],
            'farmer_access': false,
          });
        },
        () async {
          await auth.checkAuthStatus();
          expect(auth.isAuthenticated, isFalse);
          expect(auth.sessionMessage, contains('farmers'));
          expect(await ApiService.me(), isNull);
        },
      );
    },
  );
}
