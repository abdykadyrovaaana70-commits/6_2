import 'package:auto_route/auto_route.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../app/di/inject_module.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_text_style.dart';
import '../../data/local/app_database.dart';
import 'history_screen.dart';
import '../cubit/quiz_cubit.dart';

@RoutePage()
class QuizScreen extends StatefulWidget {
  const QuizScreen({super.key});

  @override
  State<QuizScreen> createState() => _QuizScreenState();
}

class _QuizScreenState extends State<QuizScreen> {
  static const _categories = <_QuizCategory>[
    _QuizCategory(null, 'All'),
    _QuizCategory(9, 'General Knowledge'),
    _QuizCategory(10, 'Entertainment: Books'),
    _QuizCategory(11, 'Entertainment: Film'),
    _QuizCategory(12, 'Entertainment: Music'),
    _QuizCategory(14, 'Entertainment: Television'),
    _QuizCategory(15, 'Entertainment: Video Games'),
    _QuizCategory(17, 'Science & Nature'),
    _QuizCategory(18, 'Science: Computers'),
    _QuizCategory(20, 'Mythology'),
    _QuizCategory(21, 'Sports'),
    _QuizCategory(22, 'Geography'),
    _QuizCategory(23, 'History'),
    _QuizCategory(24, 'Politics'),
    _QuizCategory(25, 'Art'),
    _QuizCategory(27, 'Animals'),
    _QuizCategory(28, 'Vehicles'),
  ];

  int _amount = 10;
  _QuizCategory _category = _categories.first;
  String? _difficulty;
  String? _type;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.white,
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 430),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(24, 18, 24, 26),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text('Quiz', style: AppTextStyle.title),
                  const SizedBox(height: 36),
                  const _QuizGem(),
                  const SizedBox(height: 34),
                  _AmountSlider(
                    amount: _amount,
                    onChanged: (value) {
                      setState(() => _amount = value.round());
                    },
                  ),
                  const SizedBox(height: 18),
                  _SelectField<_QuizCategory>(
                    label: 'Category',
                    value: _category,
                    items: _categories,
                    getLabel: (item) => item.name,
                    onChanged: (value) {
                      if (value != null) {
                        setState(() => _category = value);
                      }
                    },
                  ),
                  const SizedBox(height: 14),
                  _SelectField<String?>(
                    label: 'Difficulty',
                    value: _difficulty,
                    items: const [null, 'easy', 'medium', 'hard'],
                    getLabel: (item) {
                      if (item == null) {
                        return 'All';
                      }

                      return item[0].toUpperCase() + item.substring(1);
                    },
                    onChanged: (value) => setState(() => _difficulty = value),
                  ),
                  const SizedBox(height: 14),
                  _SelectField<String?>(
                    label: 'Type',
                    value: _type,
                    items: const [null, 'multiple', 'boolean'],
                    getLabel: (item) {
                      if (item == null) {
                        return 'All';
                      }

                      return item == 'boolean'
                          ? 'True / False'
                          : 'Multiple Choice';
                    },
                    onChanged: (value) => setState(() => _type = value),
                  ),
                  const Spacer(),
                  SizedBox(
                    height: 54,
                    child: FilledButton(
                      onPressed: _startQuiz,
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: AppColors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(6),
                        ),
                      ),
                      child: const Text(
                        'START',
                        style: AppTextStyle.actionButton,
                      ),
                    ),
                  ),
                  const SizedBox(height: 40),
                  const _BottomNavigation(),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  void _startQuiz() {
    final config = QuizGameConfig(
      amount: _amount,
      categoryId: _category.id,
      categoryName: _category.id == null ? 'Mixed' : _category.name,
      difficulty: _difficulty,
      type: _type,
    );

    Navigator.of(context).push(
      MaterialPageRoute<void>(builder: (_) => QuizGameScreen(config: config)),
    );
  }
}

@RoutePage()
class QuizGameScreen extends StatelessWidget {
  const QuizGameScreen({required this.config, super.key});

  final QuizGameConfig config;

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) => getIt<QuizCubit>()..loadQuiz(config: config),
      child: Scaffold(
        backgroundColor: AppColors.white,
        body: SafeArea(
          child: BlocBuilder<QuizCubit, QuizState>(
            builder: (context, state) {
              if (state is QuizInitial || state is QuizLoading) {
                return const Center(
                  child: CircularProgressIndicator(color: AppColors.purple),
                );
              }

              if (state is QuizError) {
                return _QuizErrorView(
                  message: state.message,
                  onRetry: () {
                    context.read<QuizCubit>().loadQuiz(config: config);
                  },
                );
              }

              if (state is QuizCompleted) {
                return _QuizResultView(state: state);
              }

              return _QuizQuestionView(state: state as QuizLoaded);
            },
          ),
        ),
      ),
    );
  }
}

class _QuizQuestionView extends StatelessWidget {
  const _QuizQuestionView({required this.state});

  final QuizLoaded state;

  @override
  Widget build(BuildContext context) {
    final question = state.currentQuestion;

    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 430),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(22, 16, 22, 26),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: () => Navigator.of(context).pop(),
                    icon: const Icon(Icons.chevron_left_rounded),
                  ),
                  Expanded(
                    child: Text(
                      question.category,
                      textAlign: TextAlign.center,
                      overflow: TextOverflow.ellipsis,
                      style: AppTextStyle.categoryTitle,
                    ),
                  ),
                  const SizedBox(width: 48),
                ],
              ),
              const SizedBox(height: 10),
              _ProgressWidget(
                currentQuestion: state.currentIndex + 1,
                questionsCount: state.questions.length,
              ),
              const SizedBox(height: 34),
              Text(
                question.question,
                textAlign: TextAlign.center,
                style: AppTextStyle.question,
              ),
              const SizedBox(height: 30),
              ...question.answers.map(
                (answer) => Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: _AnswerButton(
                    answer: answer,
                    selectedAnswer: state.selectedAnswer,
                    correctAnswer: question.correctAnswer,
                    isAnswerRevealed: state.isAnswerRevealed,
                  ),
                ),
              ),
              const Spacer(),
              Center(
                child: SizedBox(
                  width: state.isAnswerRevealed ? 94 : 86,
                  height: 42,
                  child: FilledButton(
                    onPressed: state.isAnswerRevealed
                        ? context.read<QuizCubit>().nextQuestion
                        : state.selectedAnswer == null
                        ? context.read<QuizCubit>().skipQuestion
                        : null,
                    style: FilledButton.styleFrom(
                      backgroundColor: state.isAnswerRevealed
                          ? AppColors.green
                          : AppColors.pink,
                      disabledBackgroundColor: AppColors.lightPink,
                      foregroundColor: AppColors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(99),
                      ),
                    ),
                    child: Text(
                      state.isAnswerRevealed ? 'Next' : 'Skip',
                      style: AppTextStyle.button,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AnswerButton extends StatelessWidget {
  const _AnswerButton({
    required this.answer,
    required this.selectedAnswer,
    required this.correctAnswer,
    required this.isAnswerRevealed,
  });

  final String answer;
  final String? selectedAnswer;
  final String correctAnswer;
  final bool isAnswerRevealed;

  @override
  Widget build(BuildContext context) {
    final isSelected = answer == selectedAnswer;
    final shouldShowResult =
        isAnswerRevealed && (isSelected || answer == correctAnswer);
    final backgroundColor = shouldShowResult
        ? _resultColor
        : isSelected
        ? AppColors.purple
        : AppColors.white;
    final textColor = isSelected || shouldShowResult
        ? AppColors.white
        : AppColors.primary;

    return SizedBox(
      height: 43,
      child: OutlinedButton(
        onPressed: selectedAnswer == null
            ? () => context.read<QuizCubit>().selectAnswer(answer)
            : null,
        style: OutlinedButton.styleFrom(
          backgroundColor: backgroundColor,
          foregroundColor: textColor,
          disabledForegroundColor: textColor,
          side: BorderSide(
            color: isSelected || shouldShowResult
                ? backgroundColor
                : AppColors.primary,
            width: 1.3,
          ),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(5)),
        ),
        child: Text(
          answer,
          textAlign: TextAlign.center,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
          style: AppTextStyle.button,
        ),
      ),
    );
  }

  Color get _resultColor {
    if (answer == correctAnswer) {
      return AppColors.green;
    }

    return AppColors.red;
  }
}

class _QuizResultView extends StatefulWidget {
  const _QuizResultView({required this.state});

  final QuizCompleted state;

  @override
  State<_QuizResultView> createState() => _QuizResultViewState();
}

class _QuizResultViewState extends State<_QuizResultView> {
  bool _isSaving = true;
  Object? _saveError;

  @override
  void initState() {
    super.initState();
    _saveResult();
  }

  Future<void> _saveResult() async {
    final state = widget.state;
    final percent = _percent;

    try {
      await getIt<AppDatabase>().saveQuizResult(
        category: state.config.categoryName,
        difficulty: state.config.difficultyLabel,
        type: state.config.typeLabel,
        correctAnswers: state.score,
        totalQuestions: state.questions.length,
        percent: percent,
      );
    } catch (error) {
      _saveError = error;
    } finally {
      if (mounted) {
        setState(() => _isSaving = false);
      }
    }
  }

  int get _percent {
    final state = widget.state;
    if (state.questions.isEmpty) {
      return 0;
    }

    return ((state.score / state.questions.length) * 100).round();
  }

  @override
  Widget build(BuildContext context) {
    final state = widget.state;
    final percent = _percent;

    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 430),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 18, 24, 26),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                'Result',
                textAlign: TextAlign.center,
                style: AppTextStyle.screenTitle,
              ),
              const SizedBox(height: 44),
              const Icon(Icons.check_rounded, size: 96, color: AppColors.green),
              const SizedBox(height: 56),
              Container(
                padding: const EdgeInsets.fromLTRB(20, 22, 20, 24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(6),
                  boxShadow: const [
                    BoxShadow(
                      color: AppColors.shadow,
                      blurRadius: 24,
                      offset: Offset(0, 9),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    Text(
                      'Category: ${state.config.categoryName}',
                      textAlign: TextAlign.center,
                      style: AppTextStyle.categoryTitle,
                    ),
                    const SizedBox(height: 26),
                    Row(
                      children: [
                        Expanded(
                          child: _ResultMetric(
                            label: 'Difficulty',
                            value: state.config.difficultyLabel,
                          ),
                        ),
                        Expanded(
                          child: _ResultMetric(
                            label: 'Correct answers',
                            value: '${state.score}/${state.questions.length}',
                          ),
                        ),
                        Expanded(
                          child: _ResultMetric(
                            label: 'Result',
                            value: '$percent%',
                          ),
                        ),
                      ],
                    ),
                    if (_isSaving || _saveError != null) ...[
                      const SizedBox(height: 18),
                      Text(
                        _isSaving ? 'Saving result...' : 'Result was not saved',
                        textAlign: TextAlign.center,
                        style: AppTextStyle.metricLabel,
                      ),
                    ],
                  ],
                ),
              ),
              const Spacer(),
              Center(
                child: SizedBox(
                  width: 94,
                  height: 42,
                  child: FilledButton(
                    onPressed: _isSaving
                        ? null
                        : () {
                            Navigator.of(context).pushReplacement(
                              MaterialPageRoute<void>(
                                builder: (_) => const HistoryScreen(),
                              ),
                            );
                          },
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.green,
                      foregroundColor: AppColors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(99),
                      ),
                    ),
                    child: const Text('Finish', style: AppTextStyle.button),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _QuizErrorView extends StatelessWidget {
  const _QuizErrorView({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(message, textAlign: TextAlign.center),
            const SizedBox(height: 18),
            FilledButton(onPressed: onRetry, child: const Text('Retry')),
          ],
        ),
      ),
    );
  }
}

class _AmountSlider extends StatelessWidget {
  const _AmountSlider({required this.amount, required this.onChanged});

  final int amount;
  final ValueChanged<double> onChanged;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text.rich(
          TextSpan(
            text: 'Questions amount: ',
            style: AppTextStyle.label,
            children: [
              TextSpan(
                text: '$amount',
                style: AppTextStyle.label.copyWith(
                  color: AppColors.text,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ],
          ),
        ),
        SliderTheme(
          data: SliderTheme.of(context).copyWith(
            trackHeight: 3,
            activeTrackColor: AppColors.purple,
            inactiveTrackColor: AppColors.border,
            thumbColor: AppColors.purple,
            overlayShape: SliderComponentShape.noOverlay,
          ),
          child: Slider(
            value: amount.toDouble(),
            min: 5,
            max: 30,
            divisions: 25,
            onChanged: onChanged,
          ),
        ),
      ],
    );
  }
}

class _SelectField<T> extends StatelessWidget {
  const _SelectField({
    required this.label,
    required this.value,
    required this.items,
    required this.getLabel,
    required this.onChanged,
  });

  final String label;
  final T value;
  final List<T> items;
  final String Function(T item) getLabel;
  final ValueChanged<T?> onChanged;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            color: AppColors.mutedText,
            fontSize: 10,
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 4),
        DropdownButtonFormField<T>(
          initialValue: value,
          isExpanded: true,
          icon: const Icon(Icons.keyboard_arrow_down_rounded, size: 18),
          decoration: InputDecoration(
            filled: true,
            fillColor: const Color(0xFFF7F7FA),
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 12,
              vertical: 9,
            ),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(4),
              borderSide: BorderSide.none,
            ),
          ),
          items: items
              .map(
                (item) => DropdownMenuItem<T>(
                  value: item,
                  child: Text(
                    getLabel(item),
                    overflow: TextOverflow.ellipsis,
                    style: AppTextStyle.button,
                  ),
                ),
              )
              .toList(),
          onChanged: onChanged,
        ),
      ],
    );
  }
}

class _QuizGem extends StatelessWidget {
  const _QuizGem();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Stack(
        alignment: Alignment.center,
        children: [
          Container(
            width: 56,
            height: 56,
            decoration: const BoxDecoration(
              shape: BoxShape.circle,
              color: AppColors.palePurple,
            ),
          ),
          const Icon(Icons.quiz_rounded, color: AppColors.purple, size: 38),
        ],
      ),
    );
  }
}

class _BottomNavigation extends StatelessWidget {
  const _BottomNavigation();

  @override
  Widget build(BuildContext context) {
    return const Row(
      mainAxisAlignment: MainAxisAlignment.spaceAround,
      children: [
        Icon(Icons.explore_outlined, color: AppColors.purple, size: 22),
        Icon(Icons.history_rounded, color: AppColors.inactiveIcon, size: 22),
        Icon(
          Icons.person_outline_rounded,
          color: AppColors.inactiveIcon,
          size: 22,
        ),
      ],
    );
  }
}

class _ResultMetric extends StatelessWidget {
  const _ResultMetric({required this.label, required this.value});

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

class _ProgressWidget extends StatelessWidget {
  const _ProgressWidget({
    required this.currentQuestion,
    required this.questionsCount,
  });

  final int currentQuestion;
  final int questionsCount;

  @override
  Widget build(BuildContext context) {
    final progress = currentQuestion / questionsCount;

    return Column(
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(99),
          child: LinearProgressIndicator(
            value: progress,
            minHeight: 5,
            backgroundColor: AppColors.border,
            color: AppColors.purple,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          '$currentQuestion/$questionsCount',
          textAlign: TextAlign.center,
          style: AppTextStyle.progress,
        ),
      ],
    );
  }
}

class _QuizCategory {
  const _QuizCategory(this.id, this.name);

  final int? id;
  final String name;
}
