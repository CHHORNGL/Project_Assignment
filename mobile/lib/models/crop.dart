class Crop {
  final int id;
  final String name;
  final String description;
  final String emoji;
  final String color;

  Crop({
    required this.id,
    required this.name,
    required this.description,
    required this.emoji,
    required this.color,
  });

  factory Crop.fromJson(Map<String, dynamic> json, {bool khmer = false}) {
    String text(String key) {
      final translated = json['${key}_kh'];
      if (khmer && translated is String && translated.isNotEmpty) {
        return translated;
      }
      return json[key] ?? '';
    }

    return Crop(
      id: json['id'],
      name: text('name'),
      description: text('description'),
      emoji: json['emoji'] ?? '🌱',
      color: json['color'] ?? '#10b981',
    );
  }
}
