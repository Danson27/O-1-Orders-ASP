import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { styles } from '../../styles/profile.styles';

export default function Profile() {
  const router = useRouter();

  // Mock function for Eli to hook his logout logic into later
  const handleLogout = () => {
    console.log("Eli's logout logic goes here!");
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>LT</Text>
        </View>
        <Text style={styles.userName}>Liran Taieb</Text>
        <Text style={styles.userEmail}>student@biu.ac.il</Text>
        
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Computer Science Admin</Text>
        </View>
      </View>

      {/* Settings Options */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Account</Text>
        
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>🍔 Order History</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>💳 Payment Methods</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>📍 Saved Addresses</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Admin Section (Hidden in production, visible for assignment) */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Restaurant Management</Text>
        
        <TouchableOpacity 
          style={[styles.menuItem, styles.adminMenuItem]}
          onPress={() => router.push('/admin')}
        >
          <Text style={[styles.menuItemText, styles.adminMenuItemText]}>⚙️ Admin Dashboard</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}