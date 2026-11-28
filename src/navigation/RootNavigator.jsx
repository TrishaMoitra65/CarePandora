import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';
import MainTabs from './MainTabs';
import LoginScreen from '../screens/auth/LoginScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import MyPlanScreen from '../screens/MyPlanScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import SearchScreen from '../screens/SearchScreen';
import PlanDetailScreen from '../screens/plan/PlanDetailScreen';
import AddMemberScreen from '../screens/member/AddMemberScreen';
import MemberDetailScreen from '../screens/member/MemberDetailScreen';

const Stack = createNativeStackNavigator();

const header = {
  headerTintColor: colors.primaryDark,
  headerStyle: { backgroundColor: '#fff' },
  headerShadowVisible: false,
};
// The sign-in screens use the page colour behind their header.
const authHeader = { ...header, headerStyle: { backgroundColor: colors.bg } };

/**
 * Signed-out users only get the auth screens, signed-in users only get the app.
 * When `user` changes, React Navigation swaps the screen set and resets to its first screen,
 * so there is no manual redirect after sign-in or sign-out.
 */
export default function RootNavigator() {
  const { ready, user } = useAuth();

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ ...header, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.bg } }}>
      {user ? (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
          <Stack.Screen name="Transactions" component={TransactionsScreen} options={{ title: 'Transaction history' }} />
          <Stack.Screen name="MyPlan" component={MyPlanScreen} options={{ title: 'My plan' }} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit profile' }} />
          <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search', animation: 'fade_from_bottom' }} />
          <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ title: 'Plan details' }} />
          <Stack.Screen name="AddMember" component={AddMemberScreen} options={{ title: 'Add member', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="MemberDetail" component={MemberDetailScreen} options={{ title: 'Member details' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ ...authHeader, headerShown: false }} />
          <Stack.Screen name="Otp" component={OtpScreen} options={{ ...authHeader, title: 'Verify OTP' }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ ...authHeader, title: 'Create account' }} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ ...authHeader, title: 'Reset password' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
