import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COLORS, organicTileBorder, EmptyState, LoadingState } from '../components/Common';
import HistoryItemCard from '../components/HistoryItemCard';
import { getHistory, toggleFavoriteHistoryItem, getSettings } from '../utils/storage';
import { Feather } from '@expo/vector-icons';

export default function HistoryScreen({ navigation }) {
  const isFocused = useIsFocused();
  const [history, setHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [settings, setSettings] = useState({ darkMode: false });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const storedHistory = await getHistory();
    const storedSettings = await getSettings();
    setHistory(storedHistory);
    setSettings(storedSettings);
    setLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  const handleFavoriteToggle = async (id) => {
    const updated = await toggleFavoriteHistoryItem(id);
    if (updated) {
      setHistory(updated);
    }
  };

  const handleQuickAction = (item) => {
    const { type, value } = item;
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

  // Filter history based on search query
  const filteredHistory = history.filter(item => {
    const searchLower = searchQuery.toLowerCase();
    return (
      item.senderName.toLowerCase().includes(searchLower) ||
      item.value.toLowerCase().includes(searchLower) ||
      item.type.toLowerCase().includes(searchLower)
    );
  });

  const isDark = settings.darkMode;
  const bgColor = isDark ? COLORS.darkBackground : COLORS.background;
  const textColor = isDark ? COLORS.darkText : COLORS.onBackground;
  const cardBg = isDark ? COLORS.darkSurface : COLORS.surface;
  const searchBorder = isDark ? COLORS.darkBorder : '#1a1c1c';

  if (loading && history.length === 0) {
    return <LoadingState message="Loading History..." darkMode={isDark} />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      {/* Brand Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#3c4a36' : COLORS.primaryContainer }]}>
        <Text style={[styles.headerTitle, { color: isDark ? COLORS.darkText : COLORS.onBackground }]}>History</Text>
      </View>

      <View style={styles.content}>
        {/* Search Bar */}
        <View style={[styles.searchContainer, organicTileBorder(isDark), { backgroundColor: cardBg, borderColor: searchBorder }]}>
          <Feather name="search" size={20} color={isDark ? '#938f99' : COLORS.outline} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Search history..."
            placeholderTextColor={isDark ? '#7a767d' : '#888'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Feather name="x" size={18} color={textColor} />
            </TouchableOpacity>
          )}
        </View>

        {/* History List */}
        <FlatList
          data={filteredHistory}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <HistoryItemCard
              item={item}
              onPress={() => navigation.navigate('DetailScreen', { item })}
              onFavoriteToggle={() => handleFavoriteToggle(item.id)}
              onActionPress={() => handleQuickAction(item)}
              darkMode={isDark}
            />
          )}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <EmptyState
                icon={<Feather name="clock" size={48} color={COLORS.primary} />}
                title={searchQuery ? 'No matches found' : 'No history yet'}
                description={searchQuery ? 'Try adjusting your search terms.' : 'Accept details shared with you via Bluetooth to see them here.'}
                darkMode={isDark}
              />
            </View>
          }
        />
      </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Kalam',
    fontSize: 16,
    paddingVertical: 4,
  },
  listContainer: {
    paddingBottom: 40,
  },
  emptyContainer: {
    marginTop: 80,
  },
});
