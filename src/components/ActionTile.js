import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { COLORS, organicTileBorder } from './Common';
import { Feather } from '@expo/vector-icons';

export default function ActionTile({ type, label, onPress, active = false, darkMode = false }) {
  const getIcon = () => {
    switch (type) {
      case 'phone':        return 'phone';
      case 'email':        return 'mail';
      case 'instagram':    return 'camera';
      case 'facebook':     return 'facebook';
      case 'linkedin':     return 'linkedin';
      case 'website':      return 'globe';
      case 'business-card': return 'credit-card';
      case 'plus':         return 'plus';
      default:             return type || 'share-2';
    }
  };

  const isAdd = type === 'plus';

  const cardBg   = isAdd
    ? (darkMode ? '#2e2e2e' : '#e8e8e8')
    : (darkMode ? COLORS.darkSurface : COLORS.surface);
  const iconColor  = isAdd
    ? (darkMode ? '#888' : '#666')
    : (darkMode ? COLORS.darkText : COLORS.onBackground);
  const labelColor = isAdd
    ? (darkMode ? '#888' : '#666')
    : (darkMode ? COLORS.darkText : COLORS.onBackground);
  const borderStyle = isAdd
    ? { borderStyle: 'dashed' }
    : {};

  return (
    <TouchableOpacity
      style={[
        styles.tile,
        organicTileBorder(darkMode),
        { backgroundColor: cardBg },
        borderStyle,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Feather
        name={getIcon()}
        size={32}
        color={iconColor}
        style={styles.icon}
      />
      <Text style={[styles.label, { color: labelColor }]} numberOfLines={2}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: '30%',
    aspectRatio: 0.9,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    marginBottom: 16,
  },
  icon: {
    marginBottom: 8,
  },
  label: {
    fontFamily: 'Kalam',
    fontSize: 14,
    textAlign: 'center',
  },
});
