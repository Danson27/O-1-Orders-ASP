import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { styles } from '../styles/login.styles';
import { COLORS } from '../styles/Theme';

import { API_BASE } from '../config/api';


export default function Login() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      console.log('Attempting login with:', username);

      const response = await fetch(`${API_BASE}/api/tokens`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username,
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Login failed', data.error || 'Invalid username or password');
        return;
      }

      console.log('Login success:', data);

      // Later you can save token/user here
      // Example:
      // await AsyncStorage.setItem('token', data.token);
const userId = data.userId || data.user?.id || data.user?._id;    
    if (!userId) {
      Alert.alert('Login failed', 'User id was not returned from server');
      return;
    }
    
    // Clear old user data first
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('userId');
    await AsyncStorage.removeItem('user');
    
    // Get full user from backend, including latitude and longitude
    const userResponse = await fetch(`${API_BASE}/api/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${data.token}`
      }
    });
    
    const fullUser = await userResponse.json();
    
    if (!userResponse.ok) {
      Alert.alert('Login failed', fullUser.error || 'Could not load user profile');
      return;
    }
    
    // Save current logged-in user
    await AsyncStorage.setItem('token', data.token);
    await AsyncStorage.setItem('userId', String(userId));
    await AsyncStorage.setItem('user', JSON.stringify(fullUser));
    
    router.replace('/(tabs)');
    } catch (error) {
      console.log('Login error:', error);
      Alert.alert('Server error', 'Could not connect to the server');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Text style={styles.logoText}>O(1) Orders</Text>
        <Text style={styles.subtitle}>Log in to access your dashboard.</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          placeholder="dan"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Log In</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
        
          <TouchableOpacity onPress={() => router.push('/Register')}>
            <Text style={styles.registerText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}