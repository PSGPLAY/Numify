import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

// Design System Style Tokens
export const COLORS = {
  primary: '#506448', // sage green
  primaryContainer: '#cde4c1', // light sage
  onPrimaryContainer: '#52674b',
  background: '#faf9f9',
  surface: '#ffffff',
  outline: '#747870',
  outlineVariant: '#c4c8be',
  onBackground: '#1a1c1c',
  onSurfaceVariant: '#444840',
  error: '#ba1a1a',
  secondaryContainer: '#e2dfde',
  onSecondaryContainer: '#636262',
  darkBackground: '#1c1b1f',
  darkSurface: '#2b2a30',
  darkText: '#e6e1e5',
  darkBorder: '#49454f',
};

// Hand-drawn asymmetric borders for large containers (XL: 24px default equivalent)
export const organicBorder = (darkMode = false) => ({
  borderWidth: 2,
  borderColor: darkMode ? COLORS.darkBorder : '#1a1c1c',
  borderTopLeftRadius: 28,
  borderTopRightRadius: 14,
  borderBottomRightRadius: 32,
  borderBottomLeftRadius: 16,
});

// Hand-drawn asymmetric borders for tiles/buttons (LG: 16px equivalent)
export const organicTileBorder = (darkMode = false) => ({
  borderWidth: 2,
  borderColor: darkMode ? COLORS.darkBorder : '#1a1c1c',
  borderTopLeftRadius: 16,
  borderTopRightRadius: 10,
  borderBottomRightRadius: 18,
  borderBottomLeftRadius: 12,
});

export const getGlobalFontFamily = () => 'Kalam';

// Reusable Loading State
export const LoadingState = ({ message = 'Loading...', darkMode = false }) => {
  const textColor = darkMode ? COLORS.darkText : COLORS.onBackground;
  return (
    <View style={[styles.center, { backgroundColor: darkMode ? COLORS.darkBackground : COLORS.background }]}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={[styles.text, { color: textColor, marginTop: 12 }]}>{message}</Text>
    </View>
  );
};

// Reusable Empty State
export const EmptyState = ({ icon, title, description, darkMode = false }) => {
  const textColor = darkMode ? COLORS.darkText : COLORS.onBackground;
  const subTextColor = darkMode ? '#938f99' : COLORS.onSurfaceVariant;
  return (
    <View style={styles.center}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.title, { color: textColor }]}>{title}</Text>
      {description && <Text style={[styles.description, { color: subTextColor }]}>{description}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  text: {
    fontFamily: 'Kalam',
    fontSize: 18,
    textAlign: 'center',
  },
  title: {
    fontFamily: 'Kalam',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontFamily: 'Kalam',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  iconContainer: {
    marginBottom: 16,
    opacity: 0.7,
  },
});
