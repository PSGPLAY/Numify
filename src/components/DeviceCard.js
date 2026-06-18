import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, organicTileBorder } from './Common';
import { Feather } from '@expo/vector-icons';

export default function DeviceCard({ name, status, avatarChar, onPress, darkMode = false }) {
  const cardBgColor = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.onBackground;
  const subTextColor = darkMode ? '#938f99' : COLORS.onSurfaceVariant;

  return (
    <TouchableOpacity
      style={[styles.container, organicTileBorder(darkMode), { backgroundColor: cardBgColor }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.avatar, { backgroundColor: COLORS.primaryContainer }]}>
        {avatarChar ? (
          <Text style={styles.avatarText}>{avatarChar}</Text>
        ) : (
          <Feather name="user" size={24} color={COLORS.onPrimaryContainer} />
        )}
      </View>
      
      <View style={styles.info}>
        <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>{name}</Text>
        <Text style={[styles.status, { color: subTextColor }]} numberOfLines={1}>{status}</Text>
      </View>
      
      <View style={styles.sendIcon}>
        <Feather name="send" size={20} color={COLORS.primary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginVertical: 6,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#1a1c1c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onPrimaryContainer,
  },
  info: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  name: {
    fontFamily: 'Kalam',
    fontSize: 18,
    fontWeight: '700',
  },
  status: {
    fontFamily: 'Kalam',
    fontSize: 12,
    marginTop: 2,
  },
  sendIcon: {
    padding: 8,
    opacity: 0.8,
  },
});
