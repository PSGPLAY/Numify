import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, organicBorder } from './Common';
import { Feather } from '@expo/vector-icons';

export default function ProfileHeader({ name, onEditPress, darkMode = false }) {
  const textColor = darkMode ? COLORS.darkText : COLORS.onBackground;
  
  return (
    <View style={styles.container}>
      <View style={styles.avatarContainer}>
        <View style={[styles.avatar, organicBorder(darkMode), { justifyContent: 'center', alignItems: 'center', backgroundColor: darkMode ? '#3c4a36' : COLORS.primaryContainer }]}>
          <Text style={{ fontFamily: 'Kalam', fontSize: 56, fontWeight: '700', color: darkMode ? COLORS.darkText : COLORS.onBackground }}>
            {name ? name.charAt(0).toUpperCase() : '?'}
          </Text>
        </View>
        <TouchableOpacity 
          style={[styles.editButton, organicBorder(darkMode)]}
          onPress={onEditPress}
          activeOpacity={0.8}
        >
          <Feather name="edit-2" size={14} color={COLORS.onBackground} />
        </TouchableOpacity>
      </View>
      <Text style={[styles.name, { color: textColor }]}>{name || 'Add Name'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 120,
    height: 120,
    backgroundColor: '#ffffff',
  },
  editButton: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: COLORS.primaryContainer,
    padding: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontFamily: 'Kalam',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
});
