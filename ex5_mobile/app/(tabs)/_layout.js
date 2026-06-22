import { Tabs } from 'expo-router';
import { styles } from '../../styles/tabs.styles';
import { COLORS } from '../../styles/Theme';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textMuted,
      headerStyle: styles.header,
      headerTitleStyle: styles.headerTitle,
    }}>
      <Tabs.Screen 
        name="index" 
        options={{ title: 'O(1) Orders', tabBarLabel: 'Home' }} 
      />
      <Tabs.Screen 
        name="orders" 
        options={{ title: 'My Orders', tabBarLabel: 'Orders' }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ title: 'Profile', tabBarLabel: 'Profile' }} 
      />
    </Tabs>
  );
}