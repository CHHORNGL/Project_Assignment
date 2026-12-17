import 'package:flutter/cupertino.dart' show CupertinoIcons;
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/auth_layout.dart';

class ResetPasswordScreen extends StatefulWidget {
  const ResetPasswordScreen({super.key, required this.email});
  final String email;

  @override
  State<ResetPasswordScreen> createState() => _ResetPasswordScreenState();
}

class _ResetPasswordScreenState extends State<ResetPasswordScreen> {
  final _form = GlobalKey<FormState>();
  late final _email = TextEditingController(text: widget.email);
  final _code = TextEditingController();
  final _password = TextEditingController();
  bool _sent = false;
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    _code.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_busy || !_form.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _busy = true;
      _error = null;
    });
    final email = _email.text.trim();
    final result = _sent
        ? await ApiService.resetPassword(email, _code.text, _password.text)
        : await ApiService.requestPasswordReset(email);
    if (!mounted) return;
    if (result['success'] == true && _sent) {
      Navigator.pop(context, email);
      return;
    }
    setState(() {
      _busy = false;
      if (result['success'] == true) {
        _sent = true;
      } else {
        _error = result['error'] ?? 'Please try again.';
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_busy,
      child: AuthPage(
        canGoBack: true,
        title: _sent ? 'Set a new password' : 'Forgot password?',
        description: _sent
            ? 'If an account exists for ${_email.text.trim()}, check your email for a 6-digit code.'
            : 'Enter your account email to receive a reset code.',
        child: Form(
          key: _form,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (_error != null) AuthNotice(_error!),
              if (!_sent)
                AuthField(
                  key: const ValueKey('reset-email'),
                  label: 'Email address',
                  hint: 'you@example.com',
                  icon: CupertinoIcons.envelope,
                  controller: _email,
                  keyboardType: TextInputType.emailAddress,
                  autofillHint: AutofillHints.email,
                  enabled: !_busy,
                  validator: validateEmail,
                  onSubmit: _submit,
                )
              else ...[
                AuthField(
                  label: 'Reset code',
                  hint: '000000',
                  icon: CupertinoIcons.number,
                  controller: _code,
                  keyboardType: TextInputType.number,
                  code: true,
                  enabled: !_busy,
                  autofillHint: AutofillHints.oneTimeCode,
                  validator: validateCode,
                ),
                const SizedBox(height: 16),
                AuthField(
                  label: 'New password',
                  hint: 'At least 6 characters',
                  icon: CupertinoIcons.lock,
                  controller: _password,
                  password: true,
                  enabled: !_busy,
                  autofillHint: AutofillHints.newPassword,
                  validator: validatePassword,
                  onSubmit: _submit,
                ),
              ],
              const SizedBox(height: 26),
              AuthButton(
                _sent ? 'Reset password' : 'Send reset code',
                onPressed: _submit,
                busy: _busy,
              ),
              if (_sent)
                TextButton(
                  onPressed: _busy
                      ? null
                      : () {
                          _code.clear();
                          _password.clear();
                          setState(() {
                            _error = null;
                            _sent = false;
                          });
                        },
                  child: const Text('Request another code'),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
