import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Modal,
  TextInput,
  TouchableOpacity,
  Animated,
  Pressable,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COLORS, organicTileBorder, LoadingState } from '../components/Common';
import InfoCard from '../components/InfoCard';
import ActionTile from '../components/ActionTile';
import { getProfile, saveProfile, getSettings, getCustomTiles, saveCustomTiles, addCustomTile } from '../utils/storage';
import { Feather } from '@expo/vector-icons';

const STANDARD_TILES = [
  { id: 'phone', type: 'phone', label: 'Phone', field: 'phone' },
  { id: 'email', type: 'email', label: 'Email', field: 'email' },
  { id: 'insta', type: 'instagram', label: 'Instagram', field: 'instagram' },
  { id: 'facebook', type: 'facebook', label: 'Facebook', field: 'facebook' },
  { id: 'linkedin', type: 'linkedin', label: 'LinkedIn', field: 'linkedin' },
  { id: 'website', type: 'website', label: 'Website', field: 'website' },
];

export default function HomeScreen({ navigation }) {
  const isFocused = useIsFocused();

  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState({ darkMode: false });
  const [loading, setLoading] = useState(true);
  const [customTiles, setCustomTiles] = useState([]);

  // ── Action bottom-sheet state ─────────────────────────────────────────────
  const [actionSheet, setActionSheet] = useState(null); // { tile, isCustom }
  const actionSheetY = useRef(new Animated.Value(300)).current;

  // ── Edit bottom-sheet state ───────────────────────────────────────────────
  const [editSheet, setEditSheet] = useState(null); // { tile, isCustom }
  const [editValue, setEditValue] = useState('');
  const editSheetY = useRef(new Animated.Value(300)).current;

  // ── Add custom tile bottom-sheet ──────────────────────────────────────────
  const [addSheetVisible, setAddSheetVisible] = useState(false);
  const addSheetY = useRef(new Animated.Value(300)).current;
  const [customTileName, setCustomTileName] = useState('');
  const [customTileIcon, setCustomTileIcon] = useState('link');
  const [customTileValue, setCustomTileValue] = useState('');

  // ─────────────────────────────────────────────────────────────────────────
  const loadData = async () => {
    setLoading(true);
    const storedProfile = await getProfile();
    const storedSettings = await getSettings();
    const storedCustomTiles = await getCustomTiles();
    setProfile(storedProfile || {});
    setSettings(storedSettings);
    setCustomTiles(storedCustomTiles || []);
    setLoading(false);
  };

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused]);

  // ─── Animation helpers ────────────────────────────────────────────────────
  const slideIn = (animVal) => {
    Animated.spring(animVal, {
      toValue: 0,
      useNativeDriver: true,
      tension: 80,
      friction: 10,
    }).start();
  };

  const slideOut = (animVal, cb) => {
    Animated.timing(animVal, {
      toValue: 300,
      duration: 220,
      useNativeDriver: true,
    }).start(() => cb && cb());
  };

  // ─── Action sheet ─────────────────────────────────────────────────────────
  const openActionSheet = (tile, isCustom = false) => {
    actionSheetY.setValue(300);
    setActionSheet({ tile, isCustom });
    slideIn(actionSheetY);
  };

  const closeActionSheet = (cb) => {
    slideOut(actionSheetY, () => {
      setActionSheet(null);
      cb && cb();
    });
  };

  const handleShare = () => {
    closeActionSheet(() => {
      const { tile, isCustom } = actionSheet;
      const value = isCustom ? tile.value : profile[tile.field];
      navigation.navigate('SendScreen', {
        shareType: tile.type,
        shareValue: value,
        senderName: profile?.name || 'User',
      });
    });
  };

  const handleReceive = () => {
    closeActionSheet(() => {
      navigation.navigate('SendScreen', {
        shareType: actionSheet.tile.type,
        shareValue: '',
        senderName: profile?.name || 'User',
        mode: 'receive',
      });
    });
  };

  const handleEdit = () => {
    const { tile, isCustom } = actionSheet;
    closeActionSheet(() => {
      const currentVal = isCustom ? tile.value : (profile[tile.field] || '');
      setEditValue(currentVal);
      editSheetY.setValue(300);
      setEditSheet({ tile, isCustom });
      slideIn(editSheetY);
    });
  };

  const handleRemove = () => {
    const { tile, isCustom } = actionSheet;
    closeActionSheet(async () => {
      if (isCustom) {
        const updated = customTiles.filter((t) => t.id !== tile.id);
        await saveCustomTiles(updated);
        setCustomTiles(updated);
      } else {
        const updatedProfile = { ...profile, [tile.field]: '' };
        await saveProfile(updatedProfile);
        setProfile(updatedProfile);
      }
    });
  };

  // ─── Edit sheet save ──────────────────────────────────────────────────────
  const handleSaveEdit = async () => {
    const { tile, isCustom } = editSheet;
    if (isCustom) {
      const updated = customTiles.map((t) =>
        t.id === tile.id ? { ...t, value: editValue } : t
      );
      await saveCustomTiles(updated);
      setCustomTiles(updated);
    } else {
      const updatedProfile = { ...profile, [tile.field]: editValue };
      await saveProfile(updatedProfile);
      setProfile(updatedProfile);
    }
    slideOut(editSheetY, () => setEditSheet(null));
  };

  const closeEditSheet = () => slideOut(editSheetY, () => setEditSheet(null));

  // ─── Add custom tile sheet ────────────────────────────────────────────────
  const openAddSheet = () => {
    addSheetY.setValue(300);
    setAddSheetVisible(true);
    slideIn(addSheetY);
  };

  const closeAddSheet = () => slideOut(addSheetY, () => setAddSheetVisible(false));

  const handleSaveCustomTile = async () => {
    if (!customTileName.trim() || !customTileValue.trim()) return;
    const newTile = {
      type: 'custom',
      label: customTileName.trim(),
      icon: customTileIcon || 'link',
      value: customTileValue.trim(),
    };
    const saved = await addCustomTile(newTile);
    if (saved) setCustomTiles((prev) => [...prev, saved]);
    setCustomTileName('');
    setCustomTileIcon('link');
    setCustomTileValue('');
    closeAddSheet();
  };

  // ─── Loading guard ────────────────────────────────────────────────────────
  if (loading && !profile) {
    return <LoadingState message="Loading Profile..." darkMode={settings.darkMode} />;
  }

  const isDark = settings.darkMode;
  const textColor = isDark ? COLORS.darkText : COLORS.onBackground;
  const modalBg = isDark ? COLORS.darkSurface : COLORS.surface;
  const inputBorder = isDark ? COLORS.darkBorder : '#1a1c1c';

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? COLORS.darkBackground : '#ffffffff' }]}>
      <View style={[styles.brandHeader, { backgroundColor: isDark ? '#3c4a36' : COLORS.primaryContainer }]}>
        <TouchableOpacity onPress={() => navigation.navigate('ProfileScreen')} activeOpacity={0.75} style={[styles.avatarBtn, { backgroundColor: isDark ? COLORS.darkSurface : '#e0e0e0' }]}>
          {profile?.name ? (
            <Text style={[styles.avatarInitials, { color: isDark ? COLORS.darkText : '#3c4a36' }]}>
              {profile.name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
            </Text>
          ) : (
            <Feather name="user" size={24} color={isDark ? COLORS.darkText : "#3c4a36"} style={styles.menuIcon} />
          )}
        </TouchableOpacity>
        <Text style={[styles.brandLogo, { color: isDark ? COLORS.darkText : '#2a3324' }]}>Numify</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

        <View style={styles.content}>
          {/* Profile Info Card */}
          <InfoCard
            name={profile?.name}
            phone={profile?.phone}
            email={profile?.email}
            darkMode={isDark}
          />

          {/* Shareable Links */}
          <Text style={[styles.sectionTitle, { color: textColor }]}>Shareable Links</Text>

          <View style={styles.grid}>
            {/* Standard tiles */}
            {STANDARD_TILES.filter(tile => {
              // Always show phone and email, or show others if they have data
              if (tile.field === 'phone' || tile.field === 'email') return true;
              return profile && profile[tile.field] && profile[tile.field].trim() !== '';
            }).map((tile) => (
              <ActionTile
                key={tile.id}
                type={tile.type}
                label={tile.label}
                onPress={() => openActionSheet(tile, false)}
                darkMode={isDark}
              />
            ))}

            {/* Custom Tiles */}
            {customTiles.map((tile) => (
              <ActionTile
                key={tile.id}
                type={tile.icon}
                label={tile.label}
                onPress={() => openActionSheet(tile, true)}
                darkMode={isDark}
              />
            ))}

            {/* Business Card */}
            <ActionTile
              type="business-card"
              label="Business Card"
              onPress={() => openActionSheet({ id: 'business-card', type: 'business-card', label: 'Business Card', icon: 'credit-card', field: 'businessCard' }, false)}
              darkMode={isDark}
            />

            {/* Plus / Add More */}
            <ActionTile
              type="plus"
              label="Add More"
              onPress={openAddSheet}
              darkMode={isDark}
            />
          </View>
        </View>
      </ScrollView>

      {/* ── Action Bottom Sheet ─────────────────────────────────────── */}
      {
        actionSheet && (
          <Modal transparent animationType="none" visible={!!actionSheet} onRequestClose={() => closeActionSheet()}>
            <Pressable style={styles.overlay} onPress={() => closeActionSheet()} />
            <Animated.View
              style={[
                styles.bottomSheet,
                { backgroundColor: modalBg, transform: [{ translateY: actionSheetY }] },
              ]}
            >
              <View style={styles.sheetHandle} />
              <Text style={[styles.sheetTitle, { color: textColor }]}>
                {actionSheet.tile.label}
              </Text>

              {/* Share */}
              <TouchableOpacity style={[styles.sheetOption, { borderColor: inputBorder }]} onPress={handleShare}>
                <Feather name="share-2" size={22} color={textColor} />
                <Text style={[styles.sheetOptionText, { color: textColor }]}>Share</Text>
              </TouchableOpacity>

              {/* Receive */}
              <TouchableOpacity style={[styles.sheetOption, { borderColor: inputBorder }]} onPress={handleReceive}>
                <Feather name="download" size={22} color={textColor} />
                <Text style={[styles.sheetOptionText, { color: textColor }]}>Receive</Text>
              </TouchableOpacity>

              {/* Edit */}
              <TouchableOpacity style={[styles.sheetOption, { borderColor: inputBorder }]} onPress={handleEdit}>
                <Feather name="edit-2" size={22} color={textColor} />
                <Text style={[styles.sheetOptionText, { color: textColor }]}>Edit</Text>
              </TouchableOpacity>

              {/* Remove */}
              <TouchableOpacity style={[styles.sheetOption, { borderColor: inputBorder, borderBottomWidth: 0 }]} onPress={handleRemove}>
                <Feather name="trash-2" size={22} color={COLORS.error} />
                <Text style={[styles.sheetOptionText, { color: COLORS.error }]}>Remove</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.sheetCancel} onPress={() => closeActionSheet()}>
                <Text style={[styles.sheetCancelText, { color: COLORS.outline }]}>Cancel</Text>
              </TouchableOpacity>
            </Animated.View>
          </Modal>
        )
      }

      {/* ── Edit Bottom Sheet ───────────────────────────────────────── */}
      {
        editSheet && (
          <Modal transparent animationType="none" visible={!!editSheet} onRequestClose={closeEditSheet}>
            <KeyboardAvoidingView
              style={{ flex: 1 }}
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
              <Pressable style={styles.overlay} onPress={closeEditSheet} />
              <Animated.View
                style={[
                  styles.bottomSheet,
                  styles.editSheet,
                  { backgroundColor: modalBg, transform: [{ translateY: editSheetY }] },
                ]}
              >
                <View style={styles.sheetHandle} />
                <Text style={[styles.sheetTitle, { color: textColor }]}>
                  Edit {editSheet.tile.label}
                </Text>

                <TextInput
                  style={[styles.editInput, { color: textColor, borderColor: inputBorder }]}
                  value={editValue}
                  onChangeText={setEditValue}
                  placeholder={`Enter ${editSheet.tile.label}...`}
                  placeholderTextColor="#999"
                  autoFocus
                  autoCapitalize="none"
                />

                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={[styles.editBtn, styles.editBtnCancel, organicTileBorder(isDark)]}
                    onPress={closeEditSheet}
                  >
                    <Text style={[styles.editBtnText, { color: COLORS.onBackground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.editBtn, styles.editBtnSave, organicTileBorder(isDark)]}
                    onPress={handleSaveEdit}
                  >
                    <Text style={[styles.editBtnText, { color: '#fff' }]}>Save</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </KeyboardAvoidingView>
          </Modal>
        )
      }

      {/* ── Add Custom Tile Bottom Sheet ────────────────────────────── */}
      {
        addSheetVisible && (
          <Modal transparent animationType="none" visible={addSheetVisible} onRequestClose={closeAddSheet}>
            <KeyboardAvoidingView
              style={{ flex: 1 }}
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
              <Pressable style={styles.overlay} onPress={closeAddSheet} />
              <Animated.View
                style={[
                  styles.bottomSheet,
                  styles.addSheet,
                  { backgroundColor: modalBg, transform: [{ translateY: addSheetY }] },
                ]}
              >
                <View style={styles.sheetHandle} />
                <Text style={[styles.sheetTitle, { color: textColor }]}>Add Custom Field</Text>

                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: isDark ? '#b0aeb3' : COLORS.onSurfaceVariant }]}>
                    Field Name
                  </Text>
                  <TextInput
                    style={[styles.input, { color: textColor, borderBottomColor: inputBorder }]}
                    value={customTileName}
                    onChangeText={setCustomTileName}
                    placeholder="e.g. TikTok"
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: isDark ? '#b0aeb3' : COLORS.onSurfaceVariant }]}>
                    Icon (Feather icon name)
                  </Text>
                  <TextInput
                    style={[styles.input, { color: textColor, borderBottomColor: inputBorder }]}
                    value={customTileIcon}
                    onChangeText={setCustomTileIcon}
                    placeholder="e.g. video, music, link"
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: isDark ? '#b0aeb3' : COLORS.onSurfaceVariant }]}>
                    URL / Username
                  </Text>
                  <TextInput
                    style={[styles.input, { color: textColor, borderBottomColor: inputBorder }]}
                    value={customTileValue}
                    onChangeText={setCustomTileValue}
                    placeholder="@username or https://..."
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={[styles.editBtn, styles.editBtnCancel, organicTileBorder(isDark)]}
                    onPress={closeAddSheet}
                  >
                    <Text style={[styles.editBtnText, { color: COLORS.onBackground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.editBtn, styles.editBtnSave, organicTileBorder(isDark)]}
                    onPress={handleSaveCustomTile}
                  >
                    <Text style={[styles.editBtnText, { color: '#fff' }]}>Add</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </KeyboardAvoidingView>
          </Modal>
        )
      }
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 120,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#1a1c1c',
  },
  menuIcon: {
    marginRight: 12,
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e0e0e0',
    marginRight: 12,
  },
  avatarInitials: {
    fontFamily: 'Kalam',
    color: '#3c4a36',
    fontSize: 18,
    fontWeight: '700',
  },
  brandLogo: {
    flex: 1,
    fontFamily: 'Kalam',
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 5,
  },
  sectionTitle: {
    fontFamily: 'Kalam',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: '5%',
    marginBottom: 24,
  },

  // ── Bottom Sheets ──────────────────────────────────────────────────────────
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 12,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 12,
  },
  editSheet: {
    paddingBottom: 40,
  },
  addSheet: {
    paddingBottom: 40,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ccc',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: 'Kalam',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 20,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 14,
  },
  sheetOptionText: {
    fontFamily: 'Kalam',
    fontSize: 18,
  },
  sheetCancel: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 10,
  },
  sheetCancelText: {
    fontFamily: 'Kalam',
    fontSize: 16,
  },

  // Edit sheet inputs
  editInput: {
    fontFamily: 'Kalam',
    fontSize: 16,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 20,
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  editBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnCancel: {
    backgroundColor: COLORS.secondaryContainer,
  },
  editBtnSave: {
    backgroundColor: '#212121',
  },
  editBtnText: {
    fontFamily: 'Kalam',
    fontSize: 16,
    fontWeight: '700',
  },

  // Add tile form
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: 'Kalam',
    fontSize: 14,
    marginBottom: 4,
  },
  input: {
    fontFamily: 'Kalam',
    fontSize: 16,
    borderBottomWidth: 2,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
});
