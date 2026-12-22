import 'package:flutter/material.dart';

class AppColors {
  AppColors._();

  static const Color bg = Color(0xFF0B1418);
  static const Color surface = Color(0xFF12222A);
  static const Color elevated = Color(0xFF1C3440);
  static const Color bone = Color(0xFFE8E1D0);
  static const Color boneMuted = Color(0xFFB5AE9E);
  static const Color amber = Color(0xFFD99A3D);
  static const Color blood = Color(0xFF8E2C2C);
  static const Color bloodBright = Color(0xFFB93D3D);
  static const Color success = Color(0xFF4F8A6B);
}

class AppTheme {
  AppTheme._();

  static ThemeData build() {
    const scheme = ColorScheme.dark(
      primary: AppColors.amber,
      onPrimary: AppColors.bg,
      secondary: AppColors.elevated,
      onSecondary: AppColors.bone,
      error: AppColors.bloodBright,
      onError: AppColors.bone,
      surface: AppColors.surface,
      onSurface: AppColors.bone,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.bg,
      textTheme: const TextTheme(
        displaySmall: TextStyle(
          fontFamily: 'serif',
          fontWeight: FontWeight.w700,
          color: AppColors.bone,
          letterSpacing: 0.6,
        ),
        headlineMedium: TextStyle(
          fontFamily: 'serif',
          fontWeight: FontWeight.w700,
          color: AppColors.bone,
          letterSpacing: 0.4,
        ),
        headlineSmall: TextStyle(
          fontFamily: 'serif',
          fontWeight: FontWeight.w600,
          color: AppColors.bone,
        ),
        titleLarge: TextStyle(
          fontFamily: 'serif',
          fontWeight: FontWeight.w600,
          color: AppColors.bone,
        ),
        titleMedium: TextStyle(
          fontWeight: FontWeight.w600,
          color: AppColors.bone,
        ),
        bodyLarge: TextStyle(
          color: AppColors.bone,
          height: 1.45,
        ),
        bodyMedium: TextStyle(
          color: AppColors.boneMuted,
          height: 1.4,
        ),
      ),
      cardTheme: CardTheme(
        color: AppColors.surface.withValues(alpha: 0.92),
        elevation: 4,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: AppColors.elevated.withValues(alpha: 0.85)),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          minimumSize: const Size(48, 52),
          backgroundColor: AppColors.amber,
          foregroundColor: AppColors.bg,
          textStyle: const TextStyle(
            fontWeight: FontWeight.w700,
            fontSize: 16,
            letterSpacing: 0.4,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(48, 48),
          foregroundColor: AppColors.bone,
          side: const BorderSide(color: AppColors.amber, width: 1.2),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.surface,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.elevated),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.elevated),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.amber, width: 1.5),
        ),
        labelStyle: const TextStyle(color: AppColors.boneMuted),
      ),
      snackBarTheme: const SnackBarThemeData(
        backgroundColor: AppColors.elevated,
        contentTextStyle: TextStyle(color: AppColors.bone),
        behavior: SnackBarBehavior.floating,
      ),
    );
  }
}
