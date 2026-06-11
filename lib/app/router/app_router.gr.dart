// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'app_router.dart';

/// generated route for
/// [QuizScreen]
class QuizRoute extends PageRouteInfo<void> {
  const QuizRoute({List<PageRouteInfo>? children})
    : super(QuizRoute.name, initialChildren: children);

  static const String name = 'QuizRoute';

  static PageInfo page = PageInfo(
    name,
    builder: (data) {
      return const QuizScreen();
    },
  );
}

/// generated route for
/// [QuizGameScreen]
class QuizGameRoute extends PageRouteInfo<QuizGameRouteArgs> {
  QuizGameRoute({required QuizGameConfig config, List<PageRouteInfo>? children})
    : super(
        QuizGameRoute.name,
        args: QuizGameRouteArgs(config: config),
        initialChildren: children,
      );

  static const String name = 'QuizGameRoute';

  static PageInfo page = PageInfo(
    name,
    builder: (data) {
      final args = data.argsAs<QuizGameRouteArgs>();
      return QuizGameScreen(config: args.config);
    },
  );
}

class QuizGameRouteArgs {
  const QuizGameRouteArgs({required this.config});

  final QuizGameConfig config;

  @override
  String toString() {
    return 'QuizGameRouteArgs{config: $config}';
  }
}

/// generated route for
/// [HistoryScreen]
class HistoryRoute extends PageRouteInfo<void> {
  const HistoryRoute({List<PageRouteInfo>? children})
    : super(HistoryRoute.name, initialChildren: children);

  static const String name = 'HistoryRoute';

  static PageInfo page = PageInfo(
    name,
    builder: (data) {
      return const HistoryScreen();
    },
  );
}
