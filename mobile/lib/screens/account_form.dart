import 'package:flutter/cupertino.dart' show CupertinoIcons;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:provider/provider.dart';

import '../providers/auth_provider.dart';
import '../services/google_auth.dart';
import '../widgets/auth_layout.dart';
import 'reset_password_screen.dart';
import 'verify_code_screen.dart';

enum _Method { password, google }

class AccountForm extends StatefulWidget {
  const AccountForm({
    super.key,
    required this.registering,
    required this.switchScreen,
  });
  final bool registering;
  final VoidCallback switchScreen;

  @override
  State<AccountForm> createState() => _AccountFormState();
}

class _AccountFormState extends State<AccountForm> {
  final _form = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _identifier = TextEditingController();
  final _password = TextEditingController();
  _Method? _pending;
  String? _error;
  bool get _register => widget.registering;

  @override
  void initState() {
    super.initState();
    if (!_register) _error = context.read<AuthProvider>().sessionMessage;
  }

  @override
  void dispose() {
    _identifier.dispose();
    _password.dispose();
    _name.dispose();
    super.dispose();
  }

  Future<void> _submit([_Method method = _Method.password]) async {
    if (_pending != null) return;
    if (method == _Method.password && !_form.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _pending = method;
      _error = null;
    });

    final auth = context.read<AuthProvider>();
    try {
      final Map<String, dynamic> result;
      if (method == _Method.google) {
        final token = await GoogleAuth.signIn();
        if (!mounted) return;
        if (token == null) {
          _error = 'Google sign-in could not be completed. Please try again.';
          return;
        }
        result = await auth.googleLogin(token);
      } else if (_register) {
        result = await auth.register(
          _identifier.text.trim(),
          _name.text.trim(),
          _password.text,
        );
      } else {
        result = await auth.login(_identifier.text.trim(), _password.text);
      }

      if (!mounted) return;
      if (result['requires_2fa'] == true) {
        Navigator.of(context).push(
          MaterialPageRoute(
            builder: (_) => VerifyCodeScreen(
              email: result['email'] ?? _identifier.text.trim(),
              purpose: result['purpose'] ?? (_register ? 'register' : 'login'),
              emailSent: result['email_sent'] != false,
            ),
          ),
        );
      } else if (result['success'] == true) {
        if (method == _Method.password) TextInput.finishAutofillContext();
      } else {
        _error = result['error'] ?? 'Please check your details and try again.';
      }
    } on GoogleSignInException catch (e) {
      if (e.code != GoogleSignInExceptionCode.canceled) {
        _error = 'Google sign-in failed. Try again or use your password.';
      }
    } on PlatformException {
      _error = 'Sign-in is unavailable on this device. Please try again.';
    } finally {
      if (mounted) setState(() => _pending = null);
    }
  }

  Future<void> _resetPassword() async {
    FocusScope.of(context).unfocus();
    final email = await Navigator.push<String>(
      context,
      MaterialPageRoute(
        builder: (_) => ResetPasswordScreen(
          email: validateEmail(_identifier.text) == null
              ? _identifier.text.trim()
              : '',
        ),
      ),
    );
    if (!mounted || email == null) return;
    _form.currentState!.reset();
    _identifier.text = email;
    _password.clear();
    setState(() => _error = null);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Password updated. Sign in with your new password.'),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final enabled = _pending == null;
    final tight =
        MediaQuery.sizeOf(context).height -
                MediaQuery.viewPaddingOf(context).bottom <
            890 ||
        _register;
    return PopScope(
      canPop: enabled,
      child: AuthPage(
        compact: _register,
        canGoBack: _register,
        title: _register ? 'Create your account' : 'Welcome back',
        description: _register
            ? 'We’ll send a code to verify your email.'
            : 'Sign in to manage your crops and diagnoses.',
        child: AutofillGroup(
          onDisposeAction: AutofillContextAction.cancel,
          child: Form(
            key: _form,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (_error != null) AuthNotice(_error!),
                if (_register) ...[
                  AuthField(
                    label: 'Full name',
                    hint: 'Enter your full name',
                    icon: CupertinoIcons.person,
                    controller: _name,
                    enabled: enabled,
                    keyboardType: TextInputType.name,
                    autofillHint: AutofillHints.name,
                    validator: (value) => (value ?? '').trim().isEmpty
                        ? 'Enter your full name.'
                        : null,
                  ),
                  const SizedBox(height: 16),
                ],
                AuthField(
                  label: _register ? 'Email address' : 'Email or username',
                  hint: _register
                      ? 'you@example.com'
                      : 'Enter your email or username',
                  controller: _identifier,
                  enabled: enabled,
                  icon: CupertinoIcons.envelope,
                  keyboardType: _register
                      ? TextInputType.emailAddress
                      : TextInputType.text,
                  autofillHint: _register
                      ? AutofillHints.email
                      : AutofillHints.username,
                  validator: _register
                      ? validateEmail
                      : (value) => (value ?? '').trim().isEmpty
                            ? 'Enter your email or username.'
                            : null,
                ),
                SizedBox(height: _register ? 16 : 9),
                AuthField(
                  label: 'Password',
                  hint: _register
                      ? 'At least 6 characters'
                      : 'Enter your password',
                  controller: _password,
                  enabled: enabled,
                  icon: CupertinoIcons.lock,
                  password: true,
                  onForgot: _register ? null : _resetPassword,
                  autofillHint: _register
                      ? AutofillHints.newPassword
                      : AutofillHints.password,
                  validator: _register
                      ? validatePassword
                      : (value) => (value ?? '').isEmpty
                            ? 'Enter your password.'
                            : null,
                  onSubmit: _submit,
                ),
                SizedBox(height: tight ? 22 : 28),
                AuthButton(
                  _register ? 'Create account' : 'Sign in',
                  busy: _pending == _Method.password,
                  onPressed: enabled ? _submit : null,
                ),
                Padding(
                  padding: EdgeInsets.symmetric(vertical: tight ? 15 : 21),
                  child: const Row(
                    children: [
                      Expanded(child: Divider(height: 1, color: authLine)),
                      Padding(
                        padding: EdgeInsets.symmetric(horizontal: 15),
                        child: Text(
                          'or',
                          style: TextStyle(color: authMuted, fontSize: 14),
                        ),
                      ),
                      Expanded(child: Divider(height: 1, color: authLine)),
                    ],
                  ),
                ),
                AuthButton(
                  'Continue with Google',
                  google: true,
                  busy: _pending == _Method.google,
                  onPressed: enabled ? () => _submit(_Method.google) : null,
                ),
                SizedBox(height: tight ? 12 : 22),
                AuthLink(
                  _register
                      ? 'Already have an account?'
                      : 'New to Agri System?',
                  _register ? 'Sign in' : 'Create account',
                  onTap: enabled
                      ? () {
                          FocusScope.of(context).unfocus();
                          widget.switchScreen();
                        }
                      : null,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
