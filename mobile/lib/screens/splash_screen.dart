import 'package:flutter/material.dart';
import '../widgets/agri_brand.dart';

class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: Color(0xFFFFFCF1),
      body: Center(child: AgriBrand(size: 88, markOnly: true)),
    );
  }
}
