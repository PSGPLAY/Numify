import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, organicTileBorder } from './Common';
import { Feather } from '@expo/vector-icons';

export default function HistoryItemCard({ item, onPress, onFavoriteToggle, onActionPress, darkMode = false }) {
  const cardBgColor = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.onBackground;
  const subTextColor = darkMode ? '#938f99' : COLORS.onSurfaceVariant;
  const dividerColor = darkMode ? COLORS.darkBorder : COLORS.outlineVariant;

  const { senderName, type, value, timestamp, isFavorite } = item;

  // Icon mapping
  const getIcon = () => {
    switch (type) {
      case 'phone': return 'phone';
      case 'email': return 'mail';
      case 'instagram': return 'instagram';
      case 'facebook': return 'facebook';
      case 'linkedin': return 'linkedin';
      case 'website': return 'globe';
      default: return 'share-2';
    }
  };

  // Action Icon mapping
  const getActionIcon = () => {
    switch (type) {
      case 'phone': return 'phone-call';
      case 'email': return 'mail';
      default: return 'external-link';
    }
  };

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, organicTileBorder(darkMode), { backgroundColor: cardBgColor }]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Icon Circle */}
      <View style={[styles.iconCircle, { backgroundColor: COLORS.primaryContainer }]}>
        <Feather name={getIcon()} size={20} color={COLORS.primary} />
      </View>

      {/* Info Container */}
      <View style={styles.info}>
        <Text style={[styles.sender, { color: textColor }]} numberOfLines={1}>{senderName}</Text>
        <Text style={[styles.value, { color: subTextColor }]} numberOfLines={1}>{value}</Text>
        <Text style={[styles.time, { color: subTextColor }]}>{formatDate(timestamp)}</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        <TouchableOpacity 
          style={[styles.favoriteButton, isFavorite && styles.favoriteButtonActive]} 
          onPress={onFavoriteToggle}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather 
            name="heart" 
            size={20} 
            color={isFavorite ? '#ffffff' : subTextColor} 
          />
        </TouchableOpacity>
        
        <View style={[styles.separator, { backgroundColor: dividerColor }]} />
        
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={onActionPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name={getActionIcon()} size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginVertical: 6,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#1a1c1c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  sender: {
    fontFamily: 'Kalam',
    fontSize: 16,
    fontWeight: '700',
  },
  value: {
    fontFamily: 'Kalam',
    fontSize: 14,
    marginTop: 1,
  },
  time: {
    fontFamily: 'Kalam',
    fontSize: 10,
    marginTop: 2,
    opacity: 0.8,
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteButton: {
    padding: 8,
    borderRadius: 16,
  },
  favoriteButtonActive: {
    backgroundColor: COLORS.error,
  },
  actionButton: {
    padding: 8,
  },
  separator: {
    width: 1,
    height: 24,
    marginHorizontal: 4,
    opacity: 0.5,
  },
});
