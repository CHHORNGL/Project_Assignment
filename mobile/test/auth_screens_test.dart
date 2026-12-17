import 'dart:convert';

import 'package:agri_system_app/providers/auth_provider.dart';
import 'package:agri_system_app/screens/login_screen.dart';
import 'package:agri_system_app/widgets/agri_brand.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<void> start(
  WidgetTester tester, {
  Size size = const Size(390, 844),
  double scale = 1,
}) async {
  SharedPreferences.setMockInitialValues({});
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = size;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    ChangeNotifierProvider(
      create: (_) => AuthProvider(),
      child: MaterialApp(
        builder: (context, child) => MediaQuery(
          data: MediaQuery.of(
            context,
          ).copyWith(textScaler: TextScaler.linear(scale)),
          child: child!,
        ),
        home: const LoginScreen(),
      ),
    ),
  );
  await tester.pumpAndSettle();
}

Future<void> press(WidgetTester tester, String text) async {
  final target = find.text(text);
  await tester.ensureVisible(target);
  await tester.pumpAndSettle();
  await tester.tap(target);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets(
    'compact phone with larger text validates and preserves password when showing it',
    (tester) async {
      await start(tester, size: const Size(320, 568), scale: 1.35);
      expect(find.byType(AgriBrand), findsOneWidget);
      await press(tester, 'Sign in');
      expect(find.text('Enter your password.'), findsOneWidget);
      final password = find.byType(TextFormField).last;
      await tester.enterText(password, ' pass ');
      final eye = find.byTooltip('Show password');
      await tester.ensureVisible(eye);
      await tester.tap(eye);
      await tester.pumpAndSettle();
      expect(
        tester.widget<EditableText>(find.byType(EditableText).last).obscureText,
        false,
      );
      await press(tester, 'Create account');
      expect(find.text('Create your account'), findsOneWidget);
      await press(tester, 'Create account');
      expect(find.text('Use at least 6 characters.'), findsOneWidget);
      await press(tester, 'Sign in');
      expect(
        tester
            .widget<EditableText>(find.byType(EditableText).last)
            .controller
            .text,
        ' pass ',
      );
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'registration opens email verification and passes the typed code',
    (tester) async {
      final paths = <String>[];
      await http.runWithClient(
        () async {
          await start(tester);
          await press(tester, 'Create account');
          final fields = find.byType(TextFormField);
          await tester.enterText(fields.at(0), 'New Farmer');
          await tester.enterText(fields.at(1), 'farmer@example.org');
          await tester.enterText(fields.at(2), ' pass ');
          await press(tester, 'Create account');
          expect(find.text('Verify your email'), findsOneWidget);
          await tester.enterText(find.byType(TextFormField), '01a2345');
          await press(tester, 'Verify code');
          expect(find.text('Invalid verification code.'), findsOneWidget);
          expect(paths, ['/api/register', '/api/verify-code']);
        },
        () => MockClient((req) async {
          paths.add(req.url.path);
          final data = jsonDecode(req.body);
          if (req.url.path == '/api/register') {
            expect(data, {
              'email': 'farmer@example.org',
              'full_name': 'New Farmer',
              'password': ' pass ',
            });
            return http.Response(
              jsonEncode({
                'success': true,
                'requires_2fa': true,
                'purpose': 'register',
                'email_sent': true,
                'email': data['email'],
              }),
              200,
              headers: {'set-cookie': 'session=pending'},
            );
          }
          expect(req.headers['cookie'], 'session=pending');
          expect(data['code'], '012345');
          return http.Response('{"error":"Invalid verification code."}', 400);
        }),
      );
    },
  );

  testWidgets(
    'password recovery uses the API and returns to sign-in without exposing diagnostic codes',
    (tester) async {
      final actions = <String>[];
      await http.runWithClient(
        () async {
          await start(tester, size: const Size(440, 956));
          await tester.enterText(
            find.byType(TextFormField).first,
            'farmer@example.org',
          );
          await press(tester, 'Forgot password?');
          await press(tester, 'Send reset code');
          expect(find.textContaining('123456'), findsNothing);
          await tester.enterText(find.byType(TextFormField).first, '010203');
          await tester.enterText(find.byType(TextFormField).last, ' new pass ');
          await press(tester, 'Reset password');
          expect(find.text('Welcome back'), findsOneWidget);
          expect(find.text('farmer@example.org'), findsOneWidget);
          expect(actions, ['send_code', 'reset_password']);
          expect(tester.takeException(), isNull);
        },
        () => MockClient((req) async {
          expect(req.url.path, '/api/reset-password');
          final data = jsonDecode(req.body);
          actions.add(data['action']);
          expect(data['email'], 'farmer@example.org');
          if (data['action'] == 'send_code') {
            return http.Response('{"success":true,"code":"123456"}', 200);
          }
          expect(data['code'], '010203');
          expect(data['password'], ' new pass ');
          return http.Response('{"success":true}', 200);
        }),
      );
    },
  );
}
