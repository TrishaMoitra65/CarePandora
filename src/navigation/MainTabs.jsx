import React from 'react';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors } from '../theme';
import { Pop } from '../components/motion';
import HomeScreen from '../screens/tabs/HomeScreen';
import PlansScreen from '../screens/tabs/PlansScreen';
import MembersScreen from '../screens/tabs/MembersScreen';
import ProvidersScreen from '../screens/tabs/ProvidersScreen';
import ProfileScreen from '../screens/tabs/ProfileScreen';

const Tab = createBottomTabNavigator();

/** Icon that springs up a little when its tab becomes active. */
const icon =
  (name, focusedName) =>
  ({ color, size, focused }) => (
    <Pop trigger={focused}>
      <Ionicons name={focused ? focusedName : name} size={size} color={color} />
    </Pop>
  );

export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerStyle: { backgroundColor: '#fff' },
        headerShadowVisible: false,
        tabBarStyle: { height: 64, paddingBottom: 8, paddingTop: 6, borderTopColor: '#E8EEF2' },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false, title: 'Home', tabBarIcon: icon('home-outline', 'home') }}
      />
      <Tab.Screen
        name="Plans"
        component={PlansScreen}
        options={{ title: 'Plans', tabBarIcon: icon('shield-checkmark-outline', 'shield-checkmark') }}
      />
      <Tab.Screen
        name="Members"
        component={MembersScreen}
        options={{ title: 'Members', tabBarIcon: icon('people-outline', 'people') }}
      />
      <Tab.Screen
        name="Providers"
        component={ProvidersScreen}
        options={{ title: 'Find care', tabBarIcon: icon('medkit-outline', 'medkit') }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false, title: 'Profile', tabBarIcon: icon('person-circle-outline', 'person-circle') }}
      />
    </Tab.Navigator>
  );
}
