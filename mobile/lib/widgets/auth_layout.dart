import 'dart:math' as math;
import 'package:flutter/cupertino.dart' show CupertinoIcons;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'agri_brand.dart';

const authGreen = Color(0xFF096448);
const authInk = Color(0xFF142F29);
const authMuted = Color(0xFF61716D);
const authLine = Color(0xFFD3DDD8);
const _radius = BorderRadius.all(Radius.circular(14));

class AuthPage extends StatelessWidget {
  const AuthPage({
    super.key,
    required this.title,
    required this.description,
    required this.child,
    this.compact = false,
    this.canGoBack = false,
  });

  final String title;
  final String description;
  final Widget child;
  final bool compact;
  final bool canGoBack;

  @override
  Widget build(BuildContext context) {
    final screen = MediaQuery.sizeOf(context);
    final wide = screen.width >= 640;
    final top = wide ? 12.0 : MediaQuery.paddingOf(context).top;
    final available = screen.height - MediaQuery.viewPaddingOf(context).bottom;
    final small = available < 890;
    final gutter = screen.width < 365 ? 20.0 : 28.0;
    // Leave room for the account switch on common phone heights. Very small
    // screens, increased text sizes and inline errors can still scroll.
    final formHeight = compact ? 620.0 : (small ? 558.0 : 600.0);
    final header = math.max(
      top + 118.0,
      math.min(math.min(screen.width * .72, 332.0), available - formHeight),
    );
    final mark = compact || small ? 40.0 : 47.0;
    final content = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Stack(
          children: [
            SizedBox(
              height: header + 24,
              width: double.infinity,
              child: Image.asset(
                'assets/images/rice_fields.png',
                fit: header + 24 < screen.width * .65
                    ? BoxFit.cover
                    : BoxFit.fill,
                alignment: const Alignment(0, .35),
                excludeFromSemantics: true,
              ),
            ),
            Positioned(
              left: 56,
              right: 56,
              top: top,
              height: math.max(46, (header + 24) * .535 - top),
              child: Center(child: AgriBrand(size: mark)),
            ),
            if (canGoBack)
              Positioned(
                left: 8,
                top: top,
                height: math.max(48, (header + 24) * .535 - top),
                child: Center(
                  child: IconButton(
                    tooltip: MaterialLocalizations.of(
                      context,
                    ).backButtonTooltip,
                    onPressed: () => Navigator.maybePop(context),
                    icon: const Icon(
                      CupertinoIcons.chevron_back,
                      color: authInk,
                      size: 24,
                    ),
                  ),
                ),
              ),
            const Positioned(
              bottom: 0,
              left: 0,
              right: 0,
              height: 25,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(30)),
                ),
              ),
            ),
          ],
        ),
        Padding(
          padding: EdgeInsets.fromLTRB(
            gutter,
            small || compact ? 0 : 8,
            gutter,
            10,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Semantics(
                header: true,
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: small ? 30 : 32,
                    fontWeight: FontWeight.w700,
                    color: authInk,
                    letterSpacing: -1.2,
                    height: 1.2,
                  ),
                ),
              ),
              const SizedBox(height: 7),
              Text(
                description,
                style: const TextStyle(
                  color: authMuted,
                  fontSize: 15,
                  height: 1.45,
                  letterSpacing: -.15,
                ),
              ),
              SizedBox(height: small || compact ? 19 : 29),
              child,
            ],
          ),
        ),
      ],
    );
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.dark,
      child: Scaffold(
        backgroundColor: wide ? const Color(0xFFF0F5EF) : Colors.white,
        body: SafeArea(
          top: wide,
          child: LayoutBuilder(
            builder: (context, constraints) {
              return SingleChildScrollView(
                keyboardDismissBehavior:
                    ScrollViewKeyboardDismissBehavior.onDrag,
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: constraints.maxHeight),
                  child: Align(
                    alignment: wide ? Alignment.center : Alignment.topCenter,
                    child: wide
                        ? Container(
                            constraints: const BoxConstraints(maxWidth: 492),
                            margin: const EdgeInsets.symmetric(vertical: 24),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(30),
                              boxShadow: const [
                                BoxShadow(
                                  color: Color(0x120E372D),
                                  blurRadius: 36,
                                  offset: Offset(0, 12),
                                ),
                              ],
                            ),
                            clipBehavior: Clip.antiAlias,
                            child: Material(
                              color: Colors.white,
                              child: content,
                            ),
                          )
                        : content,
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

class AuthField extends StatefulWidget {
  const AuthField({
    super.key,
    required this.label,
    required this.hint,
    required this.icon,
    required this.controller,
    required this.validator,
    required this.autofillHint,
    this.keyboardType,
    this.password = false,
    this.enabled = true,
    this.onSubmit,
    this.onForgot,
    this.code = false,
  });
  final String label;
  final String hint;
  final IconData icon;
  final TextEditingController controller;
  final FormFieldValidator<String> validator;
  final String autofillHint;
  final TextInputType? keyboardType;
  final bool password;
  final bool enabled;
  final VoidCallback? onSubmit;
  final VoidCallback? onForgot;
  final bool code;

  @override
  State<AuthField> createState() => _AuthFieldState();
}

class _AuthFieldState extends State<AuthField> {
  bool _obscure = true;

  @override
  Widget build(BuildContext context) {
    final label = Text(
      widget.label,
      style: const TextStyle(
        fontSize: 14,
        height: 1.4,
        color: authInk,
        fontWeight: FontWeight.w600,
      ),
    );
    const border = OutlineInputBorder(
      borderRadius: _radius,
      borderSide: BorderSide(color: authLine),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (widget.onForgot == null) ...[
          label,
          const SizedBox(height: 8),
        ] else
          Wrap(
            alignment: WrapAlignment.spaceBetween,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              label,
              TextButton(
                onPressed: widget.enabled ? widget.onForgot : null,
                style: TextButton.styleFrom(
                  minimumSize: const Size(44, 44),
                  padding: const EdgeInsets.symmetric(horizontal: 2),
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  foregroundColor: authGreen,
                  textStyle: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                child: const Text('Forgot password?'),
              ),
            ],
          ),
        Semantics(
          label: widget.label,
          child: TextFormField(
            controller: widget.controller,
            enabled: widget.enabled,
            obscureText: widget.password && _obscure,
            autocorrect: false,
            enableSuggestions: !widget.password,
            textCapitalization: widget.keyboardType == TextInputType.name
                ? TextCapitalization.words
                : TextCapitalization.none,
            keyboardType: widget.keyboardType,
            autofillHints: [widget.autofillHint],
            inputFormatters: widget.code
                ? [
                    FilteringTextInputFormatter.digitsOnly,
                    LengthLimitingTextInputFormatter(6),
                  ]
                : null,
            textInputAction: widget.onSubmit == null
                ? TextInputAction.next
                : TextInputAction.done,
            onFieldSubmitted: (_) => widget.onSubmit?.call(),
            validator: widget.validator,
            autovalidateMode: AutovalidateMode.onUserInteractionIfError,
            cursorColor: authGreen,
            style: TextStyle(
              fontSize: 16,
              height: 1.35,
              color: authInk,
              letterSpacing: widget.code ? 6 : 0,
            ),
            decoration: InputDecoration(
              filled: true,
              fillColor: const Color(0xFFFBFCFB),
              hintText: widget.hint,
              hintStyle: TextStyle(
                color: const Color(0xFF82908C),
                fontSize: 15,
                letterSpacing: widget.code ? 5 : 0,
              ),
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 15,
                vertical: 16,
              ),
              prefixIcon: Icon(widget.icon, size: 20),
              prefixIconConstraints: const BoxConstraints(minWidth: 49),
              prefixIconColor: WidgetStateColor.resolveWith(
                (states) => states.contains(WidgetState.focused)
                    ? authGreen
                    : authMuted,
              ),
              suffixIcon: widget.password
                  ? IconButton(
                      tooltip: _obscure ? 'Show password' : 'Hide password',
                      onPressed: widget.enabled
                          ? () => setState(() => _obscure = !_obscure)
                          : null,
                      color: authMuted,
                      iconSize: 20,
                      icon: Icon(
                        _obscure
                            ? CupertinoIcons.eye
                            : CupertinoIcons.eye_slash,
                      ),
                    )
                  : null,
              border: border,
              enabledBorder: border,
              focusedBorder: border.copyWith(
                borderSide: const BorderSide(color: authGreen, width: 1.6),
              ),
              errorMaxLines: 3,
              errorBorder: border.copyWith(
                borderSide: BorderSide(
                  color: Theme.of(context).colorScheme.error,
                ),
              ),
              focusedErrorBorder: border.copyWith(
                borderSide: BorderSide(
                  color: Theme.of(context).colorScheme.error,
                  width: 1.6,
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class AuthNotice extends StatelessWidget {
  const AuthNotice(this.message, {super.key, this.success = false});
  final String message;
  final bool success;

  @override
  Widget build(BuildContext context) {
    final color = success ? authGreen : const Color(0xFFA13222);
    return Semantics(
      liveRegion: true,
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(13),
        decoration: BoxDecoration(
          color: color.withValues(alpha: .065),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          children: [
            Icon(
              success
                  ? CupertinoIcons.check_mark_circled
                  : CupertinoIcons.info_circle,
              size: 19,
              color: color,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                message,
                style: TextStyle(color: color, fontSize: 14, height: 1.4),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class AuthButton extends StatelessWidget {
  const AuthButton(
    this.label, {
    super.key,
    required this.onPressed,
    this.busy = false,
    this.google = false,
  });
  final String label;
  final VoidCallback? onPressed;
  final bool busy;
  final bool google;

  @override
  Widget build(BuildContext context) {
    final ink = google ? authInk : Colors.white;
    return FilledButton(
      onPressed: busy ? null : onPressed,
      style: FilledButton.styleFrom(
        minimumSize: const Size.fromHeight(55),
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
        shape: const RoundedRectangleBorder(borderRadius: _radius),
        side: google ? const BorderSide(color: authLine) : null,
        foregroundColor: ink,
        backgroundColor: google ? Colors.white : authGreen,
        disabledBackgroundColor: google
            ? Colors.white
            : authGreen.withValues(alpha: .7),
      ),
      child: busy
          ? SizedBox.square(
              dimension: 21,
              child: CircularProgressIndicator(
                semanticsLabel: label,
                color: ink,
                strokeWidth: 2.3,
              ),
            )
          : Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                if (google) ...[
                  Image.asset(
                    'assets/images/google_logo.png',
                    width: 21,
                    height: 21,
                    excludeFromSemantics: true,
                  ),
                  const SizedBox(width: 11),
                ],
                Flexible(
                  child: Text(
                    label,
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: google ? 15 : 16,
                      fontWeight: FontWeight.w600,
                      letterSpacing: -.15,
                    ),
                  ),
                ),
                if (!google) ...[
                  const SizedBox(width: 10),
                  const Icon(CupertinoIcons.arrow_right, size: 19),
                ],
              ],
            ),
    );
  }
}

class AuthLink extends StatelessWidget {
  const AuthLink(this.prompt, this.label, {super.key, required this.onTap});
  final String prompt;
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      alignment: WrapAlignment.center,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        Text(prompt, style: const TextStyle(fontSize: 14, color: authMuted)),
        TextButton(
          style: TextButton.styleFrom(
            foregroundColor: authGreen,
            padding: const EdgeInsets.symmetric(horizontal: 6),
            textStyle: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w700,
            ),
          ),
          onPressed: onTap,
          child: Text(label),
        ),
      ],
    );
  }
}

String? validateEmail(String? raw) {
  final email = raw?.trim() ?? '';
  return RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(email)
      ? null
      : 'Enter a valid email address.';
}

String? validatePassword(String? value) =>
    (value?.runes.length ?? 0) < 6 ? 'Use at least 6 characters.' : null;

String? validateCode(String? value) =>
    value?.length == 6 ? null : 'Enter the 6-digit code.';
