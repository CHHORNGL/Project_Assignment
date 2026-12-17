import 'package:agri_system_app/services/session_cookie.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final cases = <String, String?>{
    'session=new-id; Secure; HttpOnly; SameSite=None': 'session=new-id',
    'remember_token=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/, session=rotated-id; Secure':
        'session=rotated-id',
    'session=; Max-Age=0; Path=/': 'session=',
    'remember_token=; Max-Age=0': null,
  };
  for (final entry in cases.entries) {
    test(
      'session cookie case ${cases.keys.toList().indexOf(entry.key) + 1}',
      () {
        expect(sessionCookieHeader(entry.key), entry.value);
      },
    );
  }
}
