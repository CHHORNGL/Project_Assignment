import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../providers/auth_provider.dart';
import 'chat_screen.dart';

class AISettingsScreen extends StatelessWidget {
  const AISettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final photos =
        context.watch<AuthProvider>().user?.photoDiagnosisAvailable == true;
    return Scaffold(
      appBar: AppBar(title: const Text('AI settings')),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          const ListTile(
            leading: Icon(Icons.smart_toy_outlined),
            title: Text('Agricultural assistant'),
            subtitle: Text(
              'Agri System manages the chat model on the server. You do not need a personal API key.',
            ),
          ),
          ListTile(
            leading: const Icon(Icons.photo_camera_outlined),
            title: const Text('Photo diagnosis'),
            subtitle: Text(
              photos
                  ? 'Available'
                  : 'This server supports text only. Select a crop and its symptoms in Manual Diagnosis.',
            ),
          ),
          const SizedBox(height: 24),
          FilledButton(
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const ChatScreen()),
            ),
            child: const Text('Open chat'),
          ),
        ],
      ),
    );
  }
}
