import 'package:flutter/material.dart';

class AgriBrand extends StatelessWidget {
  const AgriBrand({super.key, this.size = 46, this.markOnly = false});

  final double size;
  final bool markOnly;

  @override
  Widget build(BuildContext context) {
    final mark = Image.asset(
      'assets/images/agri_mark.png',
      width: size,
      height: size,
      filterQuality: FilterQuality.high,
      excludeFromSemantics: !markOnly,
      semanticLabel: markOnly ? 'Agri System' : null,
    );
    if (markOnly) return mark;
    return FittedBox(
      fit: BoxFit.scaleDown,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          mark,
          SizedBox(width: size * .21),
          Text(
            'Agri System',
            style: TextStyle(
              fontSize: size * .61,
              fontWeight: FontWeight.w800,
              letterSpacing: -size * .03,
              color: const Color(0xFF103D31),
            ),
          ),
        ],
      ),
    );
  }
}
