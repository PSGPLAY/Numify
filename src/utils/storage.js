import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = '@contactshare_profile';
const HISTORY_KEY = '@contactshare_history';
const SETTINGS_KEY = '@contactshare_settings';
const CUSTOM_TILES_KEY = '@contactshare_custom_tiles';

// Removed DEFAULT_PROFILE constant since we will now enforce Onboarding

const DEFAULT_SETTINGS = {
  darkMode: false,
  bluetoothEnabled: true,
};



export const getProfile = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(PROFILE_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return null;
  } catch (e) {
    console.error('Failed to load profile', e);
    return null;
  }
};

export const saveProfile = async (profile) => {
  try {
    const jsonValue = JSON.stringify(profile);
    await AsyncStorage.setItem(PROFILE_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error('Failed to save profile', e);
    return false;
  }
};

export const getHistory = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(HISTORY_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return [];
  } catch (e) {
    console.error('Failed to load history', e);
    return [];
  }
};

export const saveHistory = async (history) => {
  try {
    const jsonValue = JSON.stringify(history);
    await AsyncStorage.setItem(HISTORY_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error('Failed to save history', e);
    return false;
  }
};

export const addHistoryItem = async (item) => {
  try {
    const history = await getHistory();
    const newItem = {
      id: Date.now().toString(),
      isFavorite: false,
      timestamp: new Date().toISOString(),
      ...item,
    };
    const updatedHistory = [newItem, ...history];
    await saveHistory(updatedHistory);
    return newItem;
  } catch (e) {
    console.error('Failed to add history item', e);
    return null;
  }
};

export const toggleFavoriteHistoryItem = async (id) => {
  try {
    const history = await getHistory();
    const updatedHistory = history.map((item) => {
      if (item.id === id) {
        return { ...item, isFavorite: !item.isFavorite };
      }
      return item;
    });
    await saveHistory(updatedHistory);
    return updatedHistory;
  } catch (e) {
    console.error('Failed to toggle favorite', e);
    return null;
  }
};

export const clearHistory = async () => {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
    return true;
  } catch (e) {
    console.error('Failed to clear history', e);
    return false;
  }
};

export const getSettings = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    await saveSettings(DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  } catch (e) {
    console.error('Failed to load settings', e);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = async (settings) => {
  try {
    const jsonValue = JSON.stringify(settings);
    await AsyncStorage.setItem(SETTINGS_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error('Failed to save settings', e);
    return false;
  }
};

export const getCustomTiles = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(CUSTOM_TILES_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return [];
  } catch (e) {
    console.error('Failed to load custom tiles', e);
    return [];
  }
};

export const saveCustomTiles = async (tiles) => {
  try {
    const jsonValue = JSON.stringify(tiles);
    await AsyncStorage.setItem(CUSTOM_TILES_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error('Failed to save custom tiles', e);
    return false;
  }
};

export const addCustomTile = async (tile) => {
  try {
    const tiles = await getCustomTiles();
    const newTile = {
      id: Date.now().toString(),
      ...tile,
    };
    const updatedTiles = [...tiles, newTile];
    await saveCustomTiles(updatedTiles);
    return newTile;
  } catch (e) {
    console.error('Failed to add custom tile', e);
    return null;
  }
};

const BUSINESS_CARD_KEY = '@numify_business_card';

export const getBusinessCard = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(BUSINESS_CARD_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return null;
  } catch (e) {
    console.error('Failed to load business card', e);
    return null;
  }
};

export const saveBusinessCard = async (cardData) => {
  try {
    const jsonValue = JSON.stringify(cardData);
    await AsyncStorage.setItem(BUSINESS_CARD_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error('Failed to save business card', e);
    return false;
  }
};
