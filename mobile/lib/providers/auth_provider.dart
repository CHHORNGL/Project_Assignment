import 'package:flutter/foundation.dart';
import '../models/user.dart';
import '../services/api_service.dart';

class AuthProvider with ChangeNotifier {
  AuthProvider() {
    ApiService.sessionExpired.addListener(_expireSession);
  }

  User? _user;
  String? _sessionMessage;
  int _revision = 0;

  User? get user => _user;
  bool get isAuthenticated => _user != null;
  String? get sessionMessage => _sessionMessage;

  void _expireSession() {
    _revision++;
    _user = null;
    _sessionMessage = 'Your session expired. Please sign in again.';
    notifyListeners();
  }

  @override
  void dispose() {
    ApiService.sessionExpired.removeListener(_expireSession);
    super.dispose();
  }

  // Use the same server-side session and farmer check on every sign-in path.
  Future<void> checkAuthStatus() async {
    final revision = _revision;
    try {
      final profile = await ApiService.me();
      if (revision != _revision) return;
      if (profile != null && !profile.isFarmer) {
        await ApiService.logout();
        _user = null;
        _sessionMessage =
            'This app is for farmers. Please use the web dashboard.';
      } else {
        _user = profile;
        _sessionMessage = null;
      }
    } on ApiException catch (e) {
      // A transport failure is not a sign-out.
      _sessionMessage = e.message;
    }
    notifyListeners();
  }

  Future<Json> _authenticate(Future<Json> request) async {
    _sessionMessage = null;
    final result = await request;
    if (result['success'] != true || result['requires_2fa'] == true) {
      return result;
    }
    await checkAuthStatus();
    if (_user == null) {
      return {
        'success': false,
        'error':
            _sessionMessage ??
            'Could not confirm the session. Please sign in again.',
      };
    }
    return result;
  }

  Future<Json> login(String username, String password) =>
      _authenticate(ApiService.login(username, password));

  Future<Json> googleLogin(String idToken) =>
      _authenticate(ApiService.googleLogin(idToken));

  Future<Json> register(String email, String fullName, String password) =>
      _authenticate(ApiService.register(email, fullName, password));

  Future<Json> verifyCode(String code) =>
      _authenticate(ApiService.verifyCode(code));

  Future<void> logout() async {
    _revision++;
    await ApiService.logout();
    _user = null;
    _sessionMessage = null;
    notifyListeners();
  }
}
