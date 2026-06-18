import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Kalam_400Regular, Kalam_700Bold } from '@expo-google-fonts/kalam';
import AppNavigator from './src/navigation/AppNavigator';
import ReceiveModal from './src/components/ReceiveModal';
import { addHistoryItem, getSettings, getProfile } from './src/utils/storage';
import { requestNearbyPermissions } from './src/utils/permissions';
import {
  startAdvertise,
  stopAdvertise,
  acceptConnection,
  rejectConnection,
  onInvitationReceived,
  onTextReceived,
  Strategy,
  disconnect
} from 'expo-nearby-connections';
import { Feather } from '@expo/vector-icons';
import { COLORS, LoadingState, organicBorder } from './src/components/Common';

export default function App() {
  const [fontsLoaded] = useFonts({
    'Kalam': Kalam_400Regular,
    'Kalam-Bold': Kalam_700Bold,
  });

  const [darkMode, setDarkMode] = useState(false);
  const [receiveModalVisible, setReceiveModalVisible] = useState(false);
  const [incomingRequest, setIncomingRequest] = useState(null);
  const [activePeer, setActivePeer] = useState(null);

  // Poll settings to propagate Dark Mode changes dynamically from Settings Screen
  useEffect(() => {
    const checkSettings = async () => {
      const settings = await getSettings();
      if (settings && settings.darkMode !== darkMode) {
        setDarkMode(settings.darkMode);
      }
    };

    checkSettings();
    const interval = setInterval(checkSettings, 1000);
    return () => clearInterval(interval);
  }, [darkMode]);

  // P2P Setup for Advertising (Listening for connections)
  useEffect(() => {
    let unsubs = [];
    let isAdvertising = false;

    const setupAdvertising = async () => {
      const hasPermissions = await requestNearbyPermissions();
      if (!hasPermissions) {
        console.log('Nearby permissions denied');
        return;
      }

      const profile = await getProfile();
      const displayName = profile?.name || 'Numify User';

      try {
        await startAdvertise(displayName, Strategy.P2P_STAR);
        isAdvertising = true;
      } catch (e) {
        console.warn('Failed to start advertise:', e);
      }

      unsubs.push(
        onInvitationReceived(({ peerId, name }) => {
          setActivePeer(peerId);
          // Set partial request (missing type/value until text received)
          setIncomingRequest({ senderName: name, peerId });
          setReceiveModalVisible(true);
        })
      );

      unsubs.push(
        onTextReceived(async ({ peerId, text }) => {
          try {
            const payload = JSON.parse(text);
            await addHistoryItem(payload);
            setReceiveModalVisible(false);
            setIncomingRequest(null);
            setActivePeer(null);
            Alert.alert('Contact Received', `Contact details from ${payload.senderName || 'user'} saved to history!`);
            disconnect(peerId).catch(() => {});
          } catch(e) {
            console.warn('Failed to parse incoming payload', e);
          }
        })
      );
    };

    setupAdvertising();

    return () => {
      if (isAdvertising) stopAdvertise().catch(() => {});
      unsubs.forEach(unsub => unsub());
    };
  }, []);

  const handleAcceptReceive = async () => {
    if (activePeer) {
      try {
        await acceptConnection(activePeer);
        // Modal remains open while we wait for onTextReceived to fire and supply the actual data
      } catch (e) {
        Alert.alert('Connection Failed', 'Failed to connect to sender. Please try again.');
        setReceiveModalVisible(false);
        setIncomingRequest(null);
        setActivePeer(null);
      }
    }
  };

  const handleRejectReceive = () => {
    if (activePeer) {
      rejectConnection(activePeer).catch(() => {});
    }
    setReceiveModalVisible(false);
    setIncomingRequest(null);
    setActivePeer(null);
  };

  if (!fontsLoaded) {
    return <LoadingState message="Loading Kalam Fonts..." darkMode={darkMode} />;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <View style={[styles.container, { backgroundColor: darkMode ? COLORS.darkBackground : COLORS.background }]}>
          <StatusBar style={darkMode ? 'light' : 'dark'} />

          {/* Main Application Navigator */}
          <AppNavigator darkMode={darkMode} />



          {/* Global Receive Overlay Modal */}
          <ReceiveModal
            visible={receiveModalVisible}
            request={incomingRequest}
            onAccept={handleAcceptReceive}
            onReject={handleRejectReceive}
            darkMode={darkMode}
          />
        </View>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

});
