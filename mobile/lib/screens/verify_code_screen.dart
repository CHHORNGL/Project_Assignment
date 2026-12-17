import 'package:flutter/cupertino.dart' show CupertinoIcons;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../services/api_service.dart';
import '../widgets/auth_layout.dart';

class VerifyCodeScreen extends StatefulWidget {
  const VerifyCodeScreen({
    super.key,
    required this.email,
    required this.purpose,
    required this.emailSent,
  });
  final String email;
  final String purpose;
  final bool emailSent;

  @override
  State<VerifyCodeScreen> createState() => _VerifyCodeScreenState();
}

class _VerifyCodeScreenState extends State<VerifyCodeScreen> {
  final _form = GlobalKey<FormState>();
  final _code = TextEditingController();
  bool _verifying = false;
  bool _resending = false;
  String? _error;
  String? _notice;

  @override
  void initState() {
    super.initState();
    if (!widget.emailSent) {
      _error =
          'We couldn’t send the verification email. Try resending the code.';
    }
  }

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  Future<void> _verify() async {
    if (_verifying || _resending || !_form.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _verifying = true;
      _error = _notice = null;
    });
    final result = await context.read<AuthProvider>().verifyCode(_code.text);
    if (!mounted) return;
    if (result['success'] == true) TextInput.finishAutofillContext();
    setState(() {
      _error = result['error'];
      _verifying = false;
    });
  }

  Future<void> _resend() async {
    if (_verifying || _resending) return;
    setState(() => _resending = true);
    final result = await ApiService.resendCode();
    if (!mounted) return;
    final sent = result['success'] == true && result['email_sent'] == true;
    if (sent) _form.currentState!.reset();
    setState(() {
      _resending = false;
      _notice = sent ? 'A new code has been sent to your email.' : null;
      _error = sent
          ? null
          : result['error'] ?? 'We couldn’t send a new code. Please try again.';
    });
  }

  @override
  Widget build(BuildContext context) {
    final ready = !_verifying && !_resending;
    return PopScope(
      canPop: ready,
      child: AuthPage(
        canGoBack: true,
        title: widget.purpose == 'register'
            ? 'Verify your email'
            : 'Two-step verification',
        description: 'Enter the 6-digit code for ${widget.email}.',
        child: Form(
          key: _form,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (_error != null) AuthNotice(_error!),
              if (_notice != null) AuthNotice(_notice!, success: true),
              AuthField(
                controller: _code,
                label: 'Verification code',
                hint: '000000',
                icon: CupertinoIcons.number,
                keyboardType: TextInputType.number,
                enabled: ready,
                code: true,
                autofillHint: AutofillHints.oneTimeCode,
                validator: validateCode,
                onSubmit: _verify,
              ),
              const SizedBox(height: 24),
              AuthButton(
                'Verify code',
                busy: _verifying,
                onPressed: ready ? _verify : null,
              ),
              const SizedBox(height: 18),
              AuthLink(
                'Didn’t get a code?',
                _resending ? 'Sending…' : 'Resend code',
                onTap: ready ? _resend : null,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
