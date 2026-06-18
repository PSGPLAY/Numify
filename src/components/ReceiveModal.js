import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { COLORS, organicBorder, organicTileBorder } from './Common';
import { Feather } from '@expo/vector-icons';

export default function ReceiveModal({ visible, request, onAccept, onReject, darkMode = false }) {
  if (!request) return null;

  const { senderName, type, value } = request;
  
  const modalBgColor = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.onBackground;
  const subTextColor = darkMode ? '#938f99' : COLORS.onSurfaceVariant;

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

  const capitalize = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onReject}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, organicBorder(darkMode), { backgroundColor: modalBgColor }]}>
          {/* Header */}
          <Text style={[styles.title, { color: textColor }]}>Incoming Request!</Text>
          
          {/* Sender Profile */}
          <View style={styles.senderContainer}>
            <View style={[styles.avatar, { backgroundColor: COLORS.primaryContainer }]}>
              <Text style={styles.avatarText}>{senderName ? senderName.charAt(0) : '?'}</Text>
            </View>
            <Text style={[styles.senderName, { color: textColor }]}>{senderName}</Text>
            <Text style={[styles.subtitle, { color: subTextColor }]}>wants to share a contact detail</Text>
          </View>

          {/* Value Preview box (only if type and value are known) */}
          {type && value && (
            <View style={[styles.previewBox, organicTileBorder(darkMode), { backgroundColor: darkMode ? COLORS.darkBackground : COLORS.background }]}>
              <View style={styles.previewHeader}>
                <Feather name={getIcon()} size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
                <Text style={styles.previewLabel}>{capitalize(type)}</Text>
              </View>
              <Text style={[styles.previewValue, { color: textColor }]} numberOfLines={2}>{value}</Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.button, styles.rejectButton, organicTileBorder(darkMode)]} 
              onPress={onReject}
              activeOpacity={0.8}
            >
              <Text style={[styles.buttonText, { color: COLORS.onBackground }]}>Reject</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.acceptButton, organicTileBorder(darkMode)]} 
              onPress={onAccept}
              activeOpacity={0.8}
            >
              <Text style={[styles.buttonText, { color: '#ffffff' }]}>Accept</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '90%',
    maxWidth: 360,
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Kalam',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
  },
  senderContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#1a1c1c',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontFamily: 'Kalam',
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.onPrimaryContainer,
  },
  senderName: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    fontFamily: 'Kalam',
    fontSize: 14,
    marginTop: 4,
    opacity: 0.8,
  },
  previewBox: {
    width: '100%',
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewLabel: {
    fontFamily: 'Kalam',
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  previewValue: {
    fontFamily: 'Kalam',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectButton: {
    backgroundColor: COLORS.secondaryContainer,
  },
  acceptButton: {
    backgroundColor: '#212121',
  },
  buttonText: {
    fontFamily: 'Kalam',
    fontSize: 16,
    fontWeight: '700',
  },
});
