import 'dart:io';

import 'package:google_sign_in/google_sign_in.dart';

class GoogleAuth {
  static const _serverId = String.fromEnvironment('GOOGLE_SERVER_CLIENT_ID');
  static const _iosId = String.fromEnvironment(
    'GOOGLE_IOS_CLIENT_ID',
    defaultValue:
        '58641591919-0om8j6nv7j7g1t59v04l4onv4otfofn2.apps.googleusercontent.com',
  );
  static final _ready = GoogleSignIn.instance.initialize(
    clientId: Platform.isIOS || Platform.isMacOS ? _iosId : null,
    serverClientId: _serverId.isEmpty ? null : _serverId,
  );

  static Future<String?> signIn() async {
    await _ready;
    final account = await GoogleSignIn.instance.authenticate();
    return account.authentication.idToken;
  }
}
