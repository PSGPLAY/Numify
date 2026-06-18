import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  ScrollView,
  Modal,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, organicBorder, organicTileBorder } from '../components/Common';
import DeviceCard from '../components/DeviceCard';
import { Feather } from '@expo/vector-icons';
import { getSettings, getProfile } from '../utils/storage';
import { requestNearbyPermissions } from '../utils/permissions';
import {
  startDiscovery,
  stopDiscovery,
  onPeerFound,
  onPeerLost,
  requestConnection,
  sendText,
  onConnected,
  onDisconnected,
  Strategy,
  disconnect
} from 'expo-nearby-connections';

// Staggered Radar Ring Component using Native Animated Driver
const RadarRing = ({ delay, color }) => {
  const animated = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(animated, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
        delay: delay,
      })
    ).start();
  }, []);

  const scale = animated.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 3.2],
  });

  const opacity = animated.interpolate({
    inputRange: [0, 0.8, 1],
    outputRange: [0, 0.6, 0],
  });

  return (
    <Animated.View
      style={[
        styles.radarCircle,
        {
          borderColor: color,
          transform: [{ scale }],
          opacity,
        },
      ]}
    />
  );
};

export default function SendScreen({ route, navigation }) {
  const { shareType, shareValue, senderName } = route.params || { shareType: 'phone', shareValue: '', senderName: 'User' };
  const [settings, setSettings] = useState({ darkMode: false });
  const [scanning, setScanning] = useState(true);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const [sendingState, setSendingState] = useState('idle'); // idle, sending, success
  const slideAnim = useRef(new Animated.Value(300)).current; // Bottom sheet slide-up

  const payloadRef = useRef(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const storedSettings = await getSettings();
      setSettings(storedSettings);
    };
    fetchSettings();
  }, []);

  // P2P Setup for Discovery
  useEffect(() => {
    let unsubs = [];
    let isDiscovering = false;

    const setupDiscovery = async () => {
      const hasPermissions = await requestNearbyPermissions();
      if (!hasPermissions) {
        console.warn('Permissions denied');
        return;
      }

      const profile = await getProfile();
      const displayName = profile?.name || 'Numify User';

      try {
        await startDiscovery(displayName, Strategy.P2P_STAR);
        isDiscovering = true;
      } catch (e) {
        console.warn('Failed to start discovery:', e);
      }

      unsubs.push(
        onPeerFound((peer) => {
          setDevices((prev) => {
            if (prev.find(p => p.id === peer.peerId)) return prev;
            return [...prev, { id: peer.peerId, name: peer.name, status: 'Active', avatarChar: peer.name.charAt(0) }];
          });
        })
      );

      unsubs.push(
        onPeerLost(({ peerId }) => {
          setDevices((prev) => prev.filter((p) => p.id !== peerId));
        })
      );

      unsubs.push(
        onConnected(async ({ peerId }) => {
          if (payloadRef.current && payloadRef.current.targetPeerId === peerId) {
            try {
              await sendText(peerId, JSON.stringify(payloadRef.current.data));
              setSendingState('success');
              setTimeout(() => {
                disconnect(peerId).catch(()=>{});
                setIsBottomSheetVisible(false);
                setSendingState('idle');
                setSelectedDevice(null);
                navigation.navigate('History');
              }, 2000);
            } catch (e) {
              setSendingState('idle');
              Alert.alert('Send Failed', 'Failed to send data. Please try again.');
            }
            payloadRef.current = null;
          }
        })
      );

      unsubs.push(
        onDisconnected(({ peerId }) => {
          if (payloadRef.current?.targetPeerId === peerId) {
            setSendingState('idle');
            Alert.alert('Connection Lost', 'The connection was rejected or lost. Please try again.');
            payloadRef.current = null;
          }
        })
      );
    };

    setupDiscovery();

    return () => {
      if (isDiscovering) stopDiscovery().catch(()=>{});
      unsubs.forEach(unsub => unsub());
    };
  }, [navigation]);

  // Animate bottom sheet sliding up/down
  useEffect(() => {
    if (isBottomSheetVisible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [isBottomSheetVisible]);

  const handleDevicePress = (device) => {
    setSelectedDevice(device);
    setIsBottomSheetVisible(true);
  };

  const handleConfirmSend = async () => {
    if (!selectedDevice) return;
    setSendingState('sending');
    
    payloadRef.current = {
      targetPeerId: selectedDevice.id,
      data: {
        type: shareType,
        value: shareValue,
        senderName: senderName,
        timestamp: Date.now(),
        id: Math.random().toString(36).substring(7)
      }
    };

    try {
      await requestConnection(selectedDevice.id);
    } catch (e) {
      setSendingState('idle');
      Alert.alert('Connection Failed', 'Failed to request connection. Please try again.');
      payloadRef.current = null;
    }
  };

  const isDark = settings.darkMode;
  const bgColor = isDark ? COLORS.darkBackground : COLORS.background;
  const textColor = isDark ? COLORS.darkText : COLORS.onBackground;
  const cardBgColor = isDark ? COLORS.darkSurface : COLORS.surface;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={[styles.backButton, organicTileBorder(isDark), { backgroundColor: cardBgColor }]}
        >
          <Feather name="arrow-left" size={20} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Share Detail</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Detail to Share Card */}
        <View style={[styles.shareInfoBox, organicBorder(isDark), { backgroundColor: isDark ? '#3c4a36' : COLORS.primaryContainer }]}>
          <Text style={[styles.shareLabel, { color: isDark ? COLORS.darkText : COLORS.onPrimaryContainer }]}>
            Sharing your {shareType.toUpperCase()}:
          </Text>
          <Text style={[styles.shareValue, { color: isDark ? COLORS.darkText : COLORS.onBackground }]} numberOfLines={2}>
            {shareValue || 'No data entered'}
          </Text>
        </View>

        {/* Searching Radar Section */}
        <View style={styles.radarSection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Nearby Devices</Text>
          <View style={styles.radarContainer}>
            {scanning && (
              <>
                <RadarRing delay={0} color={COLORS.primary} />
                <RadarRing delay={1000} color={COLORS.primary} />
                <RadarRing delay={2000} color={COLORS.primary} />
              </>
            )}
            <View style={[styles.centralIcon, { backgroundColor: cardBgColor, borderColor: COLORS.primary }]}>
              <Feather name="bluetooth" size={36} color={COLORS.primary} />
            </View>
          </View>
          <View style={styles.scanningStatus}>
            <Text style={[styles.scanningText, { color: isDark ? '#938f99' : COLORS.onSurfaceVariant }]}>
              Scanning for active Bluetooth sharing...
            </Text>
          </View>
        </View>

        {/* Device List */}
        <View style={styles.deviceListContainer}>
          {devices.length === 0 ? (
            <View style={[styles.emptyList, organicTileBorder(isDark), { backgroundColor: cardBgColor }]}>
              <Feather name="loader" size={24} color={COLORS.primary} style={styles.loadingSpinner} />
              <Text style={[styles.emptyText, { color: textColor }]}>Looking for nearby devices...</Text>
            </View>
          ) : (
            devices.map((device) => (
              <DeviceCard 
                key={device.id}
                name={device.name}
                status={device.status}
                avatarChar={device.avatarChar}
                onPress={() => handleDevicePress(device)}
                darkMode={isDark}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Bottom Sheet Modal overlay */}
      <Modal
        transparent={true}
        visible={isBottomSheetVisible}
        animationType="none"
        onRequestClose={() => setIsBottomSheetVisible(false)}
      >
        <View style={styles.modalOverlay}>
          {/* Dismiss keyboard / tap outside to close */}
          <TouchableOpacity 
            style={styles.modalBackgroundDismiss} 
            activeOpacity={1} 
            onPress={() => sendingState === 'idle' && setIsBottomSheetVisible(false)}
          />

          <Animated.View 
            style={[
              styles.bottomSheet, 
              organicBorder(isDark),
              { 
                backgroundColor: cardBgColor,
                transform: [{ translateY: slideAnim }] 
              }
            ]}
          >
            {sendingState === 'idle' && (
              <View style={styles.sheetContent}>
                <View style={styles.sheetHandle} />
                <Text style={[styles.sheetTitle, { color: textColor }]}>Confirm Contact Share</Text>
                
                <View style={styles.confirmBox}>
                  <Text style={[styles.confirmText, { color: textColor }]}>
                    Send your <Text style={styles.bold}>{shareType}</Text> to <Text style={styles.bold}>{selectedDevice?.name}</Text>?
                  </Text>
                  <Text style={[styles.confirmValue, { color: isDark ? '#938f99' : COLORS.onSurfaceVariant }]}>
                    {shareValue}
                  </Text>
                </View>

                <View style={styles.sheetActions}>
                  <TouchableOpacity 
                    style={[styles.sheetButton, styles.sheetCancelButton, organicTileBorder(isDark)]}
                    onPress={() => setIsBottomSheetVisible(false)}
                  >
                    <Text style={[styles.cancelText, { color: textColor }]}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.sheetButton, styles.sheetSendButton, organicTileBorder(isDark)]}
                    onPress={handleConfirmSend}
                  >
                    <Text style={styles.sendText}>Confirm Send</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {sendingState === 'sending' && (
              <View style={styles.loadingContainer}>
                <Feather name="loader" size={40} color={COLORS.primary} style={styles.loadingSpinner} />
                <Text style={[styles.loadingTitle, { color: textColor }]}>Sending Details...</Text>
                <Text style={[styles.loadingSub, { color: isDark ? '#938f99' : COLORS.onSurfaceVariant }]}>
                  Establishing secure Bluetooth connection
                </Text>
              </View>
            )}

            {sendingState === 'success' && (
              <View style={styles.successContainer}>
                <View style={styles.successCircle}>
                  <Feather name="check" size={40} color="#ffffff" />
                </View>
                <Text style={[styles.loadingTitle, { color: textColor }]}>Sent Successfully!</Text>
                <Text style={[styles.loadingSub, { color: isDark ? '#938f99' : COLORS.onSurfaceVariant }]}>
                  Contact details shared with {selectedDevice?.name}
                </Text>
              </View>
            )}
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
  },
  shareInfoBox: {
    padding: 16,
    marginBottom: 24,
  },
  shareLabel: {
    fontFamily: 'Kalam',
    fontSize: 14,
    marginBottom: 4,
  },
  shareValue: {
    fontFamily: 'Kalam',
    fontSize: 22,
    fontWeight: '700',
  },
  radarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  radarContainer: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginVertical: 12,
  },
  radarCircle: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
  },
  centralIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scanningStatus: {
    marginTop: 16,
  },
  scanningText: {
    fontFamily: 'Kalam',
    fontSize: 14,
    textAlign: 'center',
  },
  deviceListContainer: {
    marginBottom: 40,
  },
  emptyList: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingSpinner: {
    marginRight: 12,
  },
  emptyText: {
    fontFamily: 'Kalam',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalBackgroundDismiss: {
    flex: 1,
  },
  bottomSheet: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: 24,
    paddingBottom: 36,
  },
  sheetContent: {
    alignItems: 'center',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#ccc',
    borderRadius: 2,
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  confirmBox: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  confirmText: {
    fontFamily: 'Kalam',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 4,
  },
  bold: {
    fontWeight: '700',
  },
  confirmValue: {
    fontFamily: 'Kalam',
    fontSize: 18,
    fontWeight: '700',
  },
  sheetActions: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12,
  },
  sheetButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCancelButton: {
    backgroundColor: COLORS.secondaryContainer,
  },
  sheetSendButton: {
    backgroundColor: '#212121',
  },
  cancelText: {
    fontFamily: 'Kalam',
    fontSize: 16,
    fontWeight: '700',
  },
  sendText: {
    fontFamily: 'Kalam',
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingTitle: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  loadingSub: {
    fontFamily: 'Kalam',
    fontSize: 14,
    textAlign: 'center',
  },
  successContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  successCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#506448',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
