import 'package:flutter/material.dart';

import 'app_colors.dart';

class AppTextStyle {
  const AppTextStyle._();

  static const TextStyle title = TextStyle(
    fontSize: 22,
    fontWeight: FontWeight.w800,
    color: Colors.black,
  );

  static const TextStyle screenTitle = TextStyle(
    fontSize: 16,
    fontWeight: FontWeight.w800,
    color: Colors.black,
  );

  static const TextStyle categoryTitle = TextStyle(
    fontSize: 13,
    fontWeight: FontWeight.w800,
    color: Colors.black,
  );

  static const TextStyle label = TextStyle(
    color: AppColors.mutedText,
    fontSize: 10,
    fontWeight: FontWeight.w600,
  );

  static const TextStyle question = TextStyle(
    fontSize: 18,
    height: 1.35,
    fontWeight: FontWeight.w500,
    color: Colors.black,
  );

  static const TextStyle button = TextStyle(
    fontSize: 12,
    fontWeight: FontWeight.w700,
  );

  static const TextStyle actionButton = TextStyle(
    fontSize: 13,
    fontWeight: FontWeight.w800,
    letterSpacing: 0,
  );

  static const TextStyle progress = TextStyle(
    fontSize: 10,
    color: AppColors.secondaryText,
    fontWeight: FontWeight.w600,
  );

  static const TextStyle metricLabel = TextStyle(
    color: AppColors.mutedText,
    fontSize: 9,
    fontWeight: FontWeight.w600,
  );

  static const TextStyle metricValue = TextStyle(
    color: AppColors.text,
    fontSize: 11,
    fontWeight: FontWeight.w800,
  );
}
