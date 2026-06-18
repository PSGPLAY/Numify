import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COLORS, organicBorder, organicTileBorder } from '../components/Common';
import { getProfile, saveProfile, getSettings } from '../utils/storage';
import { Feather } from '@expo/vector-icons';

// ─── Connect tile (social link display card) ──────────────────────────────────
function ConnectTile({ iconName, value, placeholder, onChangeText, isDark }) {
  const borderCol = isDark ? COLORS.darkBorder : '#1a1c1c';
  const textColor  = isDark ? COLORS.darkText   : COLORS.onBackground;
  return (
    <View style={[styles.connectTile, organicTileBorder(isDark), {
      backgroundColor: isDark ? COLORS.darkSurface : '#fff',
      borderColor: borderCol,
    }]}>
      <Feather name={iconName} size={28} color={textColor} style={styles.connectIcon} />
      <View style={[styles.connectDivider, { backgroundColor: borderCol }]} />
      <TextInput
        style={[styles.connectInput, { color: textColor }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={isDark ? '#666' : '#aaa'}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const isFocused = useIsFocused();
  const [settings, setSettings] = useState({ darkMode: false });

  // form fields
  const [name,      setName]      = useState('');
  const [phone,     setPhone]     = useState('');
  const [email,     setEmail]     = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin,  setLinkedin]  = useState('');
  const [facebook,  setFacebook]  = useState('');
  const [website,   setWebsite]   = useState('');

  const [saving, setSaving] = useState(false);

  // avatar pulse on save
  const savePulse = useRef(new Animated.Value(1)).current;

  const loadData = async () => {
    const storedProfile  = await getProfile();
    const storedSettings = await getSettings();
    if (storedProfile) {
      setName(storedProfile.name      || '');
      setPhone(storedProfile.phone    || '');
      setEmail(storedProfile.email    || '');
      setInstagram(storedProfile.instagram || '');
      setLinkedin(storedProfile.linkedin   || '');
      setFacebook(storedProfile.facebook   || '');
      setWebsite(storedProfile.website     || '');
    }
    setSettings(storedSettings || { darkMode: false });
  };

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your full name before saving.');
      return;
    }
    setSaving(true);
    Animated.sequence([
      Animated.timing(savePulse, { toValue: 0.94, duration: 80, useNativeDriver: true }),
      Animated.timing(savePulse, { toValue: 1,    duration: 150, useNativeDriver: true }),
    ]).start();

    await saveProfile({ name, phone, email, instagram, linkedin, facebook, website });
    setSaving(false);
    Alert.alert('Saved!', 'Your profile has been updated.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  // ── Derived ──────────────────────────────────────────────────────────────────
  const isDark     = settings.darkMode;
  const bgColor    = isDark ? COLORS.darkBackground : '#f0f0f0';
  const textColor  = isDark ? COLORS.darkText       : COLORS.onBackground;
  const cardBg     = isDark ? COLORS.darkSurface    : '#fff';
  const borderCol  = isDark ? COLORS.darkBorder     : '#1a1c1c';
  const headerBg   = isDark ? '#2c3828'             : '#3c4a36';
  const initials   = name.trim()
    ? name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={[styles.header, { backgroundColor: headerBg }]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather name="arrow-left" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Numify</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Avatar ────────────────────────────────────────────────────── */}
          <View style={styles.avatarSection}>
            <View style={[styles.avatarRing, { borderColor: borderCol }]}>
              <View style={[styles.avatarCircle, { backgroundColor: isDark ? '#4a5e42' : '#cde4c1' }]}>
                <Text style={[styles.avatarInitials, { color: isDark ? '#e0f0d8' : '#2a3a24' }]}>
                  {initials}
                </Text>
              </View>
              {/* Edit badge */}
              <View style={[styles.editBadge, { backgroundColor: isDark ? '#555' : '#3c4a36' }]}>
                <Feather name="edit-2" size={13} color="#fff" />
              </View>
            </View>
            <Text style={[styles.displayName, { color: textColor }]}>
              {name.trim() || 'Your Name'}
            </Text>
          </View>

          {/* ── Core Info Card ────────────────────────────────────────────── */}
          <View style={[styles.card, organicBorder(isDark), { backgroundColor: cardBg, borderColor: borderCol }]}>
            <Text style={[styles.cardTitle, { color: textColor }]}>Core Info</Text>
            <View style={[styles.cardDivider, { backgroundColor: isDark ? COLORS.darkBorder : '#d0d0d0' }]} />

            {/* Full Name */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: isDark ? '#999' : '#666' }]}>Full Name</Text>
              <TextInput
                style={[styles.fieldInput, { color: textColor, borderBottomColor: isDark ? COLORS.darkBorder : '#d0d0d0' }]}
                value={name}
                onChangeText={setName}
                placeholder="Prajwal Shrestha"
                placeholderTextColor={isDark ? '#666' : '#bbb'}
              />
            </View>

            {/* Phone */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: isDark ? '#999' : '#666' }]}>Phone</Text>
              <TextInput
                style={[styles.fieldInput, { color: textColor, borderBottomColor: isDark ? COLORS.darkBorder : '#d0d0d0' }]}
                value={phone}
                onChangeText={setPhone}
                placeholder="+977 98..."
                placeholderTextColor={isDark ? '#666' : '#bbb'}
                keyboardType="phone-pad"
              />
            </View>

            {/* Email */}
            <View style={[styles.fieldGroup, { marginBottom: 0 }]}>
              <Text style={[styles.fieldLabel, { color: isDark ? '#999' : '#666' }]}>Email</Text>
              <TextInput
                style={[styles.fieldInput, { color: textColor, borderBottomColor: 'transparent' }]}
                value={email}
                onChangeText={setEmail}
                placeholder="example@gmail.com"
                placeholderTextColor={isDark ? '#666' : '#bbb'}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* ── Connect Section ───────────────────────────────────────────── */}
          <Text style={[styles.sectionTitle, { color: textColor }]}>Connect</Text>

          <View style={styles.connectGrid}>
            <ConnectTile
              iconName="camera"
              value={instagram}
              placeholder="https://instagram.com/..."
              onChangeText={setInstagram}
              isDark={isDark}
            />
            <ConnectTile
              iconName="linkedin"
              value={linkedin}
              placeholder="https://linkedin.com/in/..."
              onChangeText={setLinkedin}
              isDark={isDark}
            />
          </View>

          <View style={styles.connectGrid}>
            <ConnectTile
              iconName="facebook"
              value={facebook}
              placeholder="https://facebook.com/..."
              onChangeText={setFacebook}
              isDark={isDark}
            />
            <ConnectTile
              iconName="globe"
              value={website}
              placeholder="https://..."
              onChangeText={setWebsite}
              isDark={isDark}
            />
          </View>

          {/* ── Save Button ───────────────────────────────────────────────── */}
          <Animated.View style={{ transform: [{ scale: savePulse }], marginTop: 8, marginBottom: 32 }}>
            <TouchableOpacity
              style={[styles.saveButton, { opacity: saving ? 0.7 : 1 }]}
              onPress={handleSave}
              activeOpacity={0.85}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Kalam',
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },

  // Scroll
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },

  // Avatar
  avatarSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarRing: {
    width: 110,
    height: 110,
    borderRadius: 20,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: 'Kalam',
    fontSize: 36,
    fontWeight: '700',
  },
  editBadge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  displayName: {
    fontFamily: 'Kalam',
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
  },

  // Card
  card: {
    padding: 20,
    marginBottom: 24,
  },
  cardTitle: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  cardDivider: {
    height: 1.5,
    marginBottom: 14,
    borderRadius: 1,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  fieldLabel: {
    fontFamily: 'Kalam',
    fontSize: 13,
    marginBottom: 4,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldInput: {
    fontFamily: 'Kalam',
    fontSize: 17,
    paddingVertical: 6,
    borderBottomWidth: 1.5,
  },

  // Section title
  sectionTitle: {
    fontFamily: 'Kalam',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
    paddingHorizontal: 2,
  },

  // Connect tiles
  connectGrid: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  connectTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 10,
  },
  connectIcon: {
    marginBottom: 8,
  },
  connectDivider: {
    width: '80%',
    height: 1.5,
    marginBottom: 8,
    borderRadius: 1,
  },
  connectInput: {
    fontFamily: 'Kalam',
    fontSize: 13,
    textAlign: 'center',
    width: '100%',
  },

  // Save button
  saveButton: {
    backgroundColor: '#1a1c1c',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonText: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
});
