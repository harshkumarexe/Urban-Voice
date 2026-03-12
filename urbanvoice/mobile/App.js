import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, View, ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io } from 'socket.io-client';

import { useAuthStore, useNotifStore } from './src/store';
import { BASE_URL } from './src/services/api';
import { COLORS, FONTS } from './src/utils/theme';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen  from './src/screens/HomeScreen';
import ReportScreen from './src/screens/ReportScreen';
import { RewardsScreen, NotificationsScreen, SOSScreen } from './src/screens/ExtraScreens';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ── BOTTOM TABS ────────────────────────────────────────────────────────────
function MainTabs({ navigation }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.border,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          height: Platform.OS === 'ios' ? 80 : 60,
        },
        tabBarActiveTintColor:   COLORS.blue,
        tabBarInactiveTintColor: COLORS.ink3,
        tabBarLabelStyle: { fontFamily: FONTS.semiBold, fontSize: 10 },
        tabBarIcon: ({ focused, color }) => {
          const icons = { Home: '🏠', Map: '🗺️', Rewards: '🎁', Profile: '👤' };
          return <Text style={{ fontSize: focused ? 22 : 20 }}>{icons[route.name]}</Text>;
        },
      })}
    >
      <Tab.Screen name="Home"    component={HomeScreen} />
      <Tab.Screen name="Map"     component={MapPlaceholder} />
      <Tab.Screen name="Rewards" component={RewardsScreen} />
      <Tab.Screen name="Profile" component={ProfilePlaceholder} />
    </Tab.Navigator>
  );
}

// ── MAP PLACEHOLDER (replace with full MapScreen) ──────────────────────────
function MapPlaceholder() {
  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor: COLORS.bg }}>
      <Text style={{ fontSize: 56 }}>🗺️</Text>
      <Text style={{ fontFamily: FONTS.bold, fontSize: 18, color: COLORS.ink, marginTop: 12 }}>Map View</Text>
      <Text style={{ color: COLORS.ink3, fontSize: 14, marginTop: 6 }}>Add react-native-maps and Google Maps API key</Text>
    </View>
  );
}

function ProfilePlaceholder() {
  const { user, logout } = useAuthStore();
  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor: COLORS.bg, padding: 24 }}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.blue, alignItems:'center', justifyContent:'center', marginBottom: 16 }}>
        <Text style={{ fontSize: 28, fontFamily: FONTS.bold, color: '#fff' }}>
          {(user?.name||'U').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}
        </Text>
      </View>
      <Text style={{ fontFamily: FONTS.bold, fontSize: 22, color: COLORS.ink }}>{user?.name}</Text>
      <Text style={{ color: COLORS.ink3, marginBottom: 24 }}>📍 {user?.location?.name || 'No location'}</Text>
      <Text style={{ fontFamily: FONTS.bold, fontSize: 28, color: COLORS.blue }}>{user?.credits || 0}</Text>
      <Text style={{ color: COLORS.ink3, marginBottom: 32 }}>Credits</Text>

      <View style={{ flexDirection:'row', gap: 16, marginBottom: 32 }}>
        {[['Reports', user?.reportCount||0], ['Followers', user?.followers?.length||0], ['Points', user?.totalPoints||0]].map(([l,v]) => (
          <View key={l} style={{ alignItems:'center' }}>
            <Text style={{ fontFamily: FONTS.extraBold, fontSize: 20, color: COLORS.ink }}>{v}</Text>
            <Text style={{ color: COLORS.ink3, fontSize: 12 }}>{l}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacityPlain style={{ padding: 14, borderRadius: 14, backgroundColor: COLORS.redLt, borderWidth: 1, borderColor: COLORS.red+'50' }} onPress={logout}>
        <Text style={{ fontFamily: FONTS.bold, color: COLORS.red }}>🚪 Log Out</Text>
      </TouchableOpacityPlain>
    </View>
  );
}

// simple touchable wrapper  
const { TouchableOpacity: TouchableOpacityPlain } = require('react-native');

// ── SOCKET.IO SETUP ────────────────────────────────────────────────────────
let socket;
function setupSocket(userId, addNew) {
  socket = io(BASE_URL.replace('/api', ''), { transports: ['websocket'] });
  socket.on('connect', () => {
    console.log('🔌 Socket connected');
    socket.emit('join_area', `user_${userId}`);
  });
  socket.on('new_notification', (notif) => addNew(notif));
  socket.on('disconnect', () => console.log('🔌 Socket disconnected'));
}

// ── ROOT APP ───────────────────────────────────────────────────────────────
export default function App() {
  const { user, token, init, loading } = useAuthStore();
  const { addNew } = useNotifStore();

  useEffect(() => { init(); }, []);

  useEffect(() => {
    if (user?._id) setupSocket(user._id, addNew);
    return () => socket?.disconnect();
  }, [user?._id]);

  if (loading) {
    return (
      <View style={{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor: '#0D1F5C' }}>
        <Text style={{ fontSize: 52, marginBottom: 16 }}>🏙️</Text>
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!token ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              <Stack.Screen name="Main"          component={MainTabs} />
              <Stack.Screen name="Report"        component={ReportScreen} options={{ presentation: 'modal' }} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ presentation: 'card' }} />
              <Stack.Screen name="SOS"           component={SOSScreen} options={{ presentation: 'modal' }} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
