import 'dart:convert';

import 'package:agri_system_app/providers/language_provider.dart';
import 'package:agri_system_app/screens/crop_knowledge_base_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  testWidgets('a Khmer crop expands to its database description', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({'app_language': 'km'});
    final language = LanguageProvider();
    await language.loadLanguage();

    await http.runWithClient(
      () async {
        await tester.pumpWidget(
          ChangeNotifierProvider.value(
            value: language,
            child: const MaterialApp(
              home: Scaffold(body: CropKnowledgeBaseScreen()),
            ),
          ),
        );
        await tester.pumpAndSettle();
        expect(find.text('ស្រូវ'), findsOneWidget);
        await tester.tap(find.text('ស្រូវ'));
        await tester.pumpAndSettle();
        expect(find.text('ដំណាំស្រូវ'), findsOneWidget);
        expect(tester.takeException(), isNull);
      },
      () => MockClient((request) async {
        expect(request.url.path, '/api/crops');
        return http.Response.bytes(
          utf8.encode(
            jsonEncode({
              'crops': [
                {
                  'id': 1,
                  'name': 'Rice',
                  'name_kh': 'ស្រូវ',
                  'description_kh': 'ដំណាំស្រូវ',
                },
              ],
            }),
          ),
          200,
        );
      }),
    );
  });
}
