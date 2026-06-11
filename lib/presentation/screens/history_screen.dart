import 'package:auto_route/auto_route.dart';
import 'package:flutter/material.dart';

import '../../app/di/inject_module.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_style.dart';
import '../../data/local/app_database.dart';

@RoutePage()
class HistoryScreen extends StatelessWidget {
  const HistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.white,
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 430),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(22, 18, 22, 26),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      IconButton(
                        onPressed: () => Navigator.of(context).pop(),
                        icon: const Icon(Icons.chevron_left_rounded),
                      ),
                      const Expanded(
                        child: Text(
                          'History',
                          textAlign: TextAlign.center,
                          style: AppTextStyle.screenTitle,
                        ),
                      ),
                      const SizedBox(width: 48),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Expanded(
                    child: FutureBuilder<List<QuizHistoryResult>>(
                      future: getIt<AppDatabase>().getQuizHistory(),
                      builder: (context, snapshot) {
                        if (snapshot.connectionState != ConnectionState.done) {
                          return const Center(
                            child: CircularProgressIndicator(
                              color: AppColors.purple,
                            ),
                          );
                        }

                        final history = snapshot.data ?? const [];

                        if (history.isEmpty) {
                          return const Center(
                            child: Text(
                              'History is empty',
                              style: AppTextStyle.categoryTitle,
                            ),
                          );
                        }

                        return ListView.separated(
                          itemCount: history.length,
                          separatorBuilder: (_, _) =>
                              const SizedBox(height: 12),
                          itemBuilder: (context, index) {
                            return _HistoryCard(result: history[index]);
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _HistoryCard extends StatelessWidget {
  const _HistoryCard({required this.result});

  final QuizHistoryResult result;

  @override
  Widget build(BuildContext context) {
    final date =
        '${result.createdAt.day.toString().padLeft(2, '0')}.'
        '${result.createdAt.month.toString().padLeft(2, '0')}.'
        '${result.createdAt.year}';

    return Container(
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(6),
        boxShadow: const [
          BoxShadow(
            color: AppColors.shadow,
            blurRadius: 18,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Category: ${result.category}',
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyle.categoryTitle,
                ),
              ),
              Text(
                date,
                style: AppTextStyle.metricLabel.copyWith(fontSize: 10),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: _HistoryMetric(
                  label: 'Difficulty',
                  value: result.difficulty,
                ),
              ),
              Expanded(
                child: _HistoryMetric(
                  label: 'Correct answers',
                  value: '${result.correctAnswers}/${result.totalQuestions}',
                ),
              ),
              Expanded(
                child: _HistoryMetric(
                  label: 'Result',
                  value: '${result.percent}%',
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _HistoryMetric extends StatelessWidget {
  const _HistoryMetric({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(
          label,
          textAlign: TextAlign.center,
          style: AppTextStyle.metricLabel,
        ),
        const SizedBox(height: 6),
        Text(
          value,
          textAlign: TextAlign.center,
          style: AppTextStyle.metricValue,
        ),
      ],
    );
  }
}
