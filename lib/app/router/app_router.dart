import 'package:auto_route/auto_route.dart';

import '../../presentation/cubit/quiz_cubit.dart';
import '../../presentation/screens/history_screen.dart';
import '../../presentation/screens/quiz_screen.dart';

part 'app_router.gr.dart';

@AutoRouterConfig()
class AppRouter extends RootStackRouter {
  @override
  List<AutoRoute> get routes => [
    AutoRoute(page: QuizRoute.page, initial: true),
    AutoRoute(page: QuizGameRoute.page),
    AutoRoute(page: HistoryRoute.page),
  ];
}
