import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { COLORS, LoadingState } from '../components/Common';
import { getProfile } from '../utils/storage';

// Screens
import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SendScreen from '../screens/SendScreen';
import DetailScreen from '../screens/DetailScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import ProfileScreen from '../screens/ProfileScreen';
import BusinessCardCreatorScreen from '../screens/BusinessCardCreatorScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabNavigator({ darkMode }) {
  const isDark = darkMode;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size, focused }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Favorites') {
            iconName = 'heart';
          } else if (route.name === 'History') {
            iconName = 'clock';
          } else if (route.name === 'Settings') {
            iconName = 'settings';
          } else if (route.name === 'Card') {
            iconName = 'credit-card';
          }

          return (
            <View style={{
              width: 60,
              height: 60,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 30,
              marginTop: 4,
            }}>
              <Feather
                name={iconName}
                size={focused ? 28 : 22}
                color={color}
              />
            </View>
          );
        },
        tabBarActiveTintColor: isDark ? COLORS.darkText : '#000000',
        tabBarInactiveTintColor: isDark ? '#938f99' : '#555555',
        tabBarLabelStyle: {
          fontFamily: 'Kalam',
          fontSize: 12,
          fontWeight: '700',
          paddingBottom: 8,
        },
        tabBarStyle: {
          backgroundColor: isDark ? COLORS.darkBackground : '#ffffff',
          borderTopWidth: isDark ? 1 : 0,
          borderTopColor: isDark ? COLORS.darkBorder : 'transparent',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          height: 80,
          paddingTop: 8,
          elevation: 10,
          shadowOpacity: 0.1,
          shadowOffset: { width: 0, height: -2 },
          position: 'absolute',
          display: route.name === 'Card' ? 'none' : 'flex',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Card" component={BusinessCardCreatorScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ darkMode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const checkProfile = async () => {
      const profile = await getProfile();
      if (profile) {
        setHasProfile(true);
      } else {
        setHasProfile(false);
      }
      setIsLoading(false);
    };
    checkProfile();
  }, []);

  if (isLoading) {
    return <LoadingState message="Starting up..." darkMode={darkMode} />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={hasProfile ? "MainTabs" : "Onboarding"}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="MainTabs">
        {(props) => <TabNavigator {...props} darkMode={darkMode} />}
      </Stack.Screen>
      <Stack.Screen name="SendScreen" component={SendScreen} />
      <Stack.Screen name="DetailScreen" component={DetailScreen} />
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen name="BusinessCardCreatorScreen" component={BusinessCardCreatorScreen} />
    </Stack.Navigator>
  );
}
