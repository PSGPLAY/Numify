import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, organicBorder, organicTileBorder } from '../components/Common';
import { Feather } from '@expo/vector-icons';
import { getSettings } from '../utils/storage';

export default function DetailScreen({ route, navigation }) {
  const { item } = route.params || {};
  const [settings, setSettings] = useState({ darkMode: false });

  useEffect(() => {
    const loadSettings = async () => {
      const storedSettings = await getSettings();
      setSettings(storedSettings);
    };
    loadSettings();
  }, []);

  if (!item) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No item details found.</Text>
      </View>
    );
  }

  const { senderName, type, value, timestamp } = item;

  const handleAction = () => {
    let url = '';
    if (type === 'phone') {
      url = `tel:${value.replace(/\s+/g, '')}`;
    } else if (type === 'email') {
      url = `mailto:${value}`;
    } else if (type === 'website') {
      url = value.startsWith('http') ? value : `https://${value}`;
    } else if (type === 'instagram') {
      const handle = value.replace('@', '');
      url = `https://instagram.com/${handle}`;
    } else if (type === 'linkedin') {
      url = value.startsWith('http') ? value : `https://linkedin.com${value.startsWith('/') ? '' : '/'}${value}`;
    } else if (type === 'facebook') {
      url = `https://facebook.com/${value}`;
    }

    if (url) {
      Linking.openURL(url).catch((err) => console.error('Failed to open URL:', err));
    }
  };

  // Label configuration
  const getLabelAndBtnText = () => {
    switch (type) {
      case 'phone':
        return { label: 'Phone Number', btnText: 'Call Number', icon: 'phone-call' };
      case 'email':
        return { label: 'Email Address', btnText: 'Send Email', icon: 'mail' };
      case 'instagram':
        return { label: 'Instagram Handle', btnText: 'Open Profile', icon: 'instagram' };
      case 'facebook':
        return { label: 'Facebook Username', btnText: 'Open Profile', icon: 'facebook' };
      case 'linkedin':
        return { label: 'LinkedIn Handle', btnText: 'Connect on LinkedIn', icon: 'linkedin' };
      case 'website':
        return { label: 'Website Link', btnText: 'Open in Browser', icon: 'globe' };
      default:
        return { label: 'Contact Value', btnText: 'Open Detail', icon: 'external-link' };
    }
  };

  const config = getLabelAndBtnText();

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

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (e) {
      return '';
    }
  };

  const isDark = settings.darkMode;
  const bgColor = isDark ? COLORS.darkBackground : COLORS.background;
  const textColor = isDark ? COLORS.darkText : COLORS.onBackground;
  const cardBgColor = isDark ? COLORS.darkSurface : COLORS.surface;
  const borderCol = isDark ? COLORS.darkBorder : '#1a1c1c';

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
        <Text style={[styles.headerTitle, { color: textColor }]}>Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {/* Info Card */}
        <View style={[styles.detailCard, organicBorder(isDark), { backgroundColor: cardBgColor, borderColor: borderCol }]}>
          {/* Contact Category Badge */}
          <View style={[styles.iconContainer, { backgroundColor: COLORS.primaryContainer }]}>
            <Feather name={getIcon()} size={32} color={COLORS.primary} />
          </View>
          
          <Text style={[styles.senderName, { color: textColor }]}>{senderName}</Text>
          <Text style={[styles.categoryLabel, { color: isDark ? '#b0aeb3' : COLORS.onSurfaceVariant }]}>{config.label}</Text>
          
          {/* Main Info Display */}
          <View style={[styles.valueBox, organicTileBorder(isDark), { backgroundColor: isDark ? COLORS.darkBackground : COLORS.background }]}>
            <Text style={[styles.valueText, { color: textColor }]} selectTextOnFocus={true}>
              {value}
            </Text>
          </View>
          
          <Text style={[styles.timestamp, { color: isDark ? '#938f99' : COLORS.outline }]}>
            Received on: {formatDate(timestamp)}
          </Text>
        </View>

        {/* Action Call to Button */}
        <TouchableOpacity 
          style={[styles.actionBtn, organicBorder(isDark), { backgroundColor: '#212121' }]} 
          onPress={handleAction}
          activeOpacity={0.8}
        >
          <Feather name={config.icon} size={22} color="#ffffff" style={styles.btnIcon} />
          <Text style={styles.actionBtnText}>{config.btnText}</Text>
        </TouchableOpacity>
      </View>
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
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 24,
  },
  detailCard: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#1a1c1c',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  senderName: {
    fontFamily: 'Kalam',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryLabel: {
    fontFamily: 'Kalam',
    fontSize: 14,
    marginBottom: 12,
  },
  valueBox: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  valueText: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  timestamp: {
    fontFamily: 'Kalam',
    fontSize: 12,
    opacity: 0.8,
  },
  actionBtn: {
    flexDirection: 'row',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnIcon: {
    marginRight: 10,
  },
  actionBtnText: {
    fontFamily: 'Kalam',
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontFamily: 'Kalam',
    fontSize: 18,
    color: COLORS.error,
  },
});
