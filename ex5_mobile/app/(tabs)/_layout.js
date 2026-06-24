import { Tabs } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { COLORS } from '../../styles/Theme';

function TabEmoji({ emoji, color }) {
  return (
    <Text style={[styles.tabIcon, { color }]}>
      {emoji}
    </Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: styles.tabBarLabel,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerTitleAlign: 'center',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'O(1) Orders',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => (
            <TabEmoji emoji="🏠" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: 'My Orders',
          tabBarLabel: 'Orders',
          tabBarIcon: ({ color }) => (
            <TabEmoji emoji="🧾" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => (
            <TabEmoji emoji="👤" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 70,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  tabIcon: {
    fontSize: 22,
    marginBottom: -2,
  },

  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },

  header: {
    backgroundColor: COLORS.background,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
  },
});