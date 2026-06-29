import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { styles } from '../../styles/profile.styles';
import { API_BASE } from '../../config/api';

export default function Profile() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('userId');

      if (!token || !userId) {
        router.replace('/login');
        return;
      }

      const response = await fetch(`${API_BASE}/api/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        console.log('Failed to load profile:', data);
        router.replace('/login');
        return;
      }

      setUser(data);
      await AsyncStorage.setItem('user', JSON.stringify(data));
    } catch (error) {
      console.log('Profile error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('userId');
    await AsyncStorage.removeItem('user');

    router.replace('/login');
  };

  const getProfilePicUri = () => {
    if (!user?.profilePic) {
      return null;
    }

    const fixedPath = user.profilePic.replace(/\\/g, '/');

    if (fixedPath.startsWith('http')) {
      return fixedPath;
    }

    return `${API_BASE}/${fixedPath}`;
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
        <Text>Loading profile...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Error loading profile.</Text>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Return to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const initials = user.name
    ? user.name
        .split(' ')
        .map(part => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const profilePicUri = getProfilePicUri();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.avatarPlaceholder}>
          {profilePicUri ? (
            <Image
              source={{ uri: profilePicUri }}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 60
              }}
            />
          ) : (
            <Text style={styles.avatarText}>{initials}</Text>
          )}
        </View>

        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>@{user.username}</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {user.role === 'admin' ? 'Computer Science Admin' : 'Customer'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Account</Text>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>📞 {user.phone || 'No phone'}</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>📍 {user.address || 'No address'}</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        {/* Replace your current Order History button with this: */}
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => router.push('/history')}
        >
          <Text style={styles.menuItemText}>🍔 Order History</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {user.role === 'admin' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Restaurant Management</Text>

          <TouchableOpacity
            style={[styles.menuItem, styles.adminMenuItem]}
            onPress={() => router.push('/admin')}
          >
            <Text style={[styles.menuItemText, styles.adminMenuItemText]}>
              ⚙️ Admin Dashboard
            </Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}