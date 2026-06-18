import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  Share
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COLORS, organicBorder, organicTileBorder } from '../components/Common';
import { getSettings, saveSettings, clearHistory, getHistory } from '../utils/storage';
import { Feather } from '@expo/vector-icons';

export default function SettingsScreen({ navigation }) {
  const isFocused = useIsFocused();
  const [settings, setSettings] = useState({ darkMode: false, bluetoothEnabled: true });

  const loadSettings = async () => {
    const storedSettings = await getSettings();
    setSettings(storedSettings);
  };

  useEffect(() => {
    if (isFocused) {
      loadSettings();
    }
  }, [isFocused]);

  const handleDarkModeToggle = async (value) => {
    const updatedSettings = { ...settings, darkMode: value };
    setSettings(updatedSettings);
    await saveSettings(updatedSettings);

    // Broadcast a change event (handled by event emitter or simply re-rendering when navigated)
    // In our root App.js we will poll/update settings as well so it propagates globally.
  };

  const handleBluetoothToggle = async () => {
    const updatedSettings = { ...settings, bluetoothEnabled: !settings.bluetoothEnabled };
    setSettings(updatedSettings);
    await saveSettings(updatedSettings);
    Alert.alert(
      "Bluetooth Status",
      updatedSettings.bluetoothEnabled ? "Bluetooth sharing activated." : "Bluetooth sharing deactivated."
    );
  };

  const handleClearHistory = () => {
    Alert.alert(
      "Clear History",
      "Are you sure you want to delete all received contacts? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete All",
          style: "destructive",
          onPress: async () => {
            const success = await clearHistory();
            if (success) {
              Alert.alert("Success", "Sharing history cleared.");
            }
          }
        }
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const history = await getHistory();
      if (!history || history.length === 0) {
        Alert.alert('No Data', 'You have no contact history to export yet.');
        return;
      }

      // Build CSV
      const header = 'Sender Name,Type,Value,Date Received';
      const rows = history.map((item) => {
        const date = item.timestamp ? new Date(item.timestamp).toLocaleString() : '';
        const safeName = (item.senderName || '').replace(/,/g, ' ');
        const safeType = (item.type || '').replace(/,/g, ' ');
        const safeValue = (item.value || '').replace(/,/g, ' ');
        return `"${safeName}","${safeType}","${safeValue}","${date}"`;
      });
      const csv = [header, ...rows].join('\n');

      await Share.share({
        title: 'Numify Contacts Export',
        message: csv,
      });
    } catch (e) {
      Alert.alert('Export Failed', 'Could not export contacts. Please try again.');
    }
  };

  const isDark = settings.darkMode;
  const bgColor = isDark ? COLORS.darkBackground : COLORS.background;
  const textColor = isDark ? COLORS.darkText : COLORS.onBackground;
  const cardBg = isDark ? COLORS.darkSurface : COLORS.surface;
  const borderCol = isDark ? COLORS.darkBorder : '#1a1c1c';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      {/* Brand Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#3c4a36' : COLORS.primaryContainer }]}>
        <Text style={[styles.headerTitle, { color: isDark ? COLORS.darkText : COLORS.onBackground }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Appearance Card */}
        <View style={[styles.card, organicBorder(isDark), { backgroundColor: cardBg, borderColor: borderCol }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Appearance</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Feather name="moon" size={20} color={COLORS.primary} style={styles.settingIcon} />
              <Text style={[styles.settingLabel, { color: textColor }]}>Dark Mode</Text>
            </View>
            <Switch
              value={settings.darkMode}
              onValueChange={handleDarkModeToggle}
              trackColor={{ false: '#d9d9d9', true: COLORS.primaryContainer }}
              thumbColor={settings.darkMode ? COLORS.primary : '#f4f3f3'}
            />
          </View>
        </View>

        {/* Connection Card */}
        <View style={[styles.card, organicBorder(isDark), { backgroundColor: cardBg, borderColor: borderCol }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Connectivity</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Feather name="bluetooth" size={20} color={COLORS.primary} style={styles.settingIcon} />
              <Text style={[styles.settingLabel, { color: textColor }]}>Bluetooth Sharing</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.statusBadge,
                { backgroundColor: settings.bluetoothEnabled ? COLORS.primaryContainer : COLORS.secondaryContainer }
              ]}
              onPress={handleBluetoothToggle}
            >
              <Text style={[
                styles.statusText,
                { color: settings.bluetoothEnabled ? COLORS.primary : COLORS.onSecondaryContainer }
              ]}>
                {settings.bluetoothEnabled ? 'Active' : 'Disabled'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Data Management Card */}
        <View style={[styles.card, organicBorder(isDark), { backgroundColor: cardBg, borderColor: borderCol }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Data Management</Text>

          <TouchableOpacity
            style={[styles.actionRow, { borderBottomWidth: 1, borderBottomColor: isDark ? COLORS.darkBorder : '#e2e2e2' }]}
            onPress={handleExportData}
          >
            <View style={styles.settingText}>
              <Feather name="download" size={20} color={COLORS.primary} style={styles.settingIcon} />
              <Text style={[styles.settingLabel, { color: textColor }]}>Export Contacts (CSV)</Text>
            </View>
            <Feather name="chevron-right" size={20} color={isDark ? '#938f99' : COLORS.outline} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionRow} onPress={handleClearHistory}>
            <View style={styles.settingText}>
              <Feather name="trash-2" size={20} color={COLORS.error} style={styles.settingIcon} />
              <Text style={[styles.settingLabel, { color: COLORS.error }]}>Clear Share History</Text>
            </View>
            <Feather name="chevron-right" size={20} color={isDark ? '#938f99' : COLORS.outline} />
          </TouchableOpacity>
        </View>

        {/* About Card */}
        <View style={[styles.card, organicBorder(isDark), { backgroundColor: cardBg, borderColor: borderCol }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>About</Text>
          <View style={styles.aboutContent}>
            <Text style={[styles.aboutAppName, { color: textColor }]}>Numify</Text>
            <Text style={[styles.aboutAppVer, { color: isDark ? '#938f99' : COLORS.onSurfaceVariant }]}>v1.0.0 (Release-Build)</Text>
            <Text style={[styles.aboutDescription, { color: textColor }]}>
              Numify is a warm, handwriting-themed digital business card application designed to share standalone contact credentials via Bluetooth proximity triggers.
            </Text>
            <Text style={[styles.aboutDesignCredit, { color: COLORS.primary }]}>
              Organic Script design by Prajwal
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#1a1c1c',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'Kalam',
    fontSize: 24,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  card: {
    padding: 18,
  },
  cardTitle: {
    fontFamily: 'Kalam',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#c4c8be',
    paddingBottom: 6,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  settingText: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: 12,
  },
  settingLabel: {
    fontFamily: 'Kalam',
    fontSize: 16,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontFamily: 'Kalam',
    fontSize: 14,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  aboutContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  aboutAppName: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
  },
  aboutAppVer: {
    fontFamily: 'Kalam',
    fontSize: 12,
    marginBottom: 12,
  },
  aboutDescription: {
    fontFamily: 'Kalam',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  aboutDesignCredit: {
    fontFamily: 'Kalam',
    fontSize: 14,
    fontWeight: '700',
  },
});
