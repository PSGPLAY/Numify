import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Linking,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COLORS, EmptyState, LoadingState } from '../components/Common';
import HistoryItemCard from '../components/HistoryItemCard';
import { getHistory, toggleFavoriteHistoryItem, getSettings } from '../utils/storage';
import { Feather } from '@expo/vector-icons';

export default function FavoritesScreen({ navigation }) {
  const isFocused = useIsFocused();
  const [favorites, setFavorites] = useState([]);
  const [settings, setSettings] = useState({ darkMode: false });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const storedHistory = await getHistory();
    const storedSettings = await getSettings();
    const favs = storedHistory.filter(item => item.isFavorite);
    setFavorites(favs);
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
      // Refresh local favorites list
      const favs = updated.filter(item => item.isFavorite);
      setFavorites(favs);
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
      Linking.canOpenURL(url)
        .then((supported) => {
          if (supported) {
            Linking.openURL(url);
          } else {
            Alert.alert('Cannot Open Link', `Don't know how to open: ${url}`);
          }
        })
        .catch((err) => console.error('An error occurred', err));
    }
  };

  const isDark = settings.darkMode;
  const bgColor = isDark ? COLORS.darkBackground : COLORS.background;

  if (loading && favorites.length === 0) {
    return <LoadingState message="Loading Favorites..." darkMode={isDark} />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      {/* Brand Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#3c4a36' : COLORS.primaryContainer }]}>
        <Text style={[styles.headerTitle, { color: isDark ? COLORS.darkText : COLORS.onBackground }]}>Favorites</Text>
      </View>

      <View style={styles.content}>
        {/* Favorites List */}
        <FlatList
          data={favorites}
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
                icon={<Feather name="heart" size={48} color={COLORS.error} />}
                title="No favorites yet"
                description="Tap the heart icon on items in your History to save them here for quick access."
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
  listContainer: {
    paddingBottom: 40,
  },
  emptyContainer: {
    marginTop: 80,
  },
});
