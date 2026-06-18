import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, organicBorder } from './Common';

export default function InfoCard({ name, phone, email, darkMode = false }) {
  const cardBg = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.onBackground;
  const subTextColor = darkMode ? '#938f99' : COLORS.onSurfaceVariant;
  const dividerColor = darkMode ? COLORS.darkBorder : COLORS.outlineVariant;
  const borderCol = darkMode ? COLORS.darkBorder : '#1a1c1c';

  return (
    <View style={[styles.card, organicBorder(darkMode), { backgroundColor: cardBg, borderColor: borderCol }]}>
      <View style={styles.field}>
        <Text style={[styles.label, { color: subTextColor }]}>Name</Text>
        <Text style={[styles.value, { color: textColor }]} numberOfLines={1}>
          {name || 'Not provided'}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: dividerColor }]} />

      <View style={styles.field}>
        <Text style={[styles.label, { color: subTextColor }]}>Phone</Text>
        <Text style={[styles.value, { color: textColor }]} numberOfLines={1}>
          {phone || 'Not provided'}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: dividerColor }]} />

      <View style={[styles.field, { marginBottom: 0 }]}>
        <Text style={[styles.label, { color: subTextColor }]}>Email</Text>
        <Text style={[styles.value, { color: textColor }]} numberOfLines={1}>
          {email || 'Not provided'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginVertical: 12,
  },
  field: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  label: {
    fontFamily: 'Kalam',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontFamily: 'Kalam',
    fontSize: 16,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: 12,
  },
  divider: {
    height: 1,
    borderRadius: 1,
    opacity: 0.5,
  },
});
