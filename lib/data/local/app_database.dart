import 'package:drift/drift.dart';
import 'package:drift_flutter/drift_flutter.dart';

class AppDatabase extends GeneratedDatabase {
  AppDatabase()
    : super(
        driftDatabase(
          name: 'quiz_history',
          web: DriftWebOptions(
            sqlite3Wasm: Uri.parse('sqlite3.wasm'),
            driftWorker: Uri.parse('drift_worker.js'),
          ),
        ),
      );

  @override
  int get schemaVersion => 1;

  @override
  Iterable<TableInfo<Table, Object?>> get allTables => const [];

  @override
  MigrationStrategy get migration => MigrationStrategy(
    onCreate: (_) async {
      await customStatement('''
        CREATE TABLE quiz_results (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          category TEXT NOT NULL,
          difficulty TEXT NOT NULL,
          type TEXT NOT NULL,
          correct_answers INTEGER NOT NULL,
          total_questions INTEGER NOT NULL,
          percent INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );
      ''');
    },
  );

  Future<void> saveQuizResult({
    required String category,
    required String difficulty,
    required String type,
    required int correctAnswers,
    required int totalQuestions,
    required int percent,
  }) async {
    await customInsert(
      '''
        INSERT INTO quiz_results (
          category,
          difficulty,
          type,
          correct_answers,
          total_questions,
          percent,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ''',
      variables: [
        Variable.withString(category),
        Variable.withString(difficulty),
        Variable.withString(type),
        Variable.withInt(correctAnswers),
        Variable.withInt(totalQuestions),
        Variable.withInt(percent),
        Variable.withInt(DateTime.now().millisecondsSinceEpoch),
      ],
    );
  }

  Future<List<QuizHistoryResult>> getQuizHistory() async {
    final rows = await customSelect('''
        SELECT
          id,
          category,
          difficulty,
          type,
          correct_answers,
          total_questions,
          percent,
          created_at
        FROM quiz_results
        ORDER BY created_at DESC
      ''').get();

    return rows.map(QuizHistoryResult.fromRow).toList();
  }
}

class QuizHistoryResult {
  const QuizHistoryResult({
    required this.id,
    required this.category,
    required this.difficulty,
    required this.type,
    required this.correctAnswers,
    required this.totalQuestions,
    required this.percent,
    required this.createdAt,
  });

  final int id;
  final String category;
  final String difficulty;
  final String type;
  final int correctAnswers;
  final int totalQuestions;
  final int percent;
  final DateTime createdAt;

  factory QuizHistoryResult.fromRow(QueryRow row) {
    return QuizHistoryResult(
      id: row.read<int>('id'),
      category: row.read<String>('category'),
      difficulty: row.read<String>('difficulty'),
      type: row.read<String>('type'),
      correctAnswers: row.read<int>('correct_answers'),
      totalQuestions: row.read<int>('total_questions'),
      percent: row.read<int>('percent'),
      createdAt: DateTime.fromMillisecondsSinceEpoch(
        row.read<int>('created_at'),
      ),
    );
  }
}
