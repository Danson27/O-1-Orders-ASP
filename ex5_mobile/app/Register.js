import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Switch
} from 'react-native';
import { useRouter } from 'expo-router';
import { styles } from '../styles/login.styles';
import { COLORS } from '../styles/Theme';

import { API_BASE } from '../config/api';

export default function Register() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    passwordConfirm: '',
    name: '',
    phone: '',
    address: '',
    latitude: '',
    longitude: '',
    role: 'customer'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const usernameRegex = /^[a-z0-9]+$/;

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (!usernameRegex.test(formData.username)) {
      newErrors.username = 'Username can only contain lowercase letters and numbers';
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Password must be at least 8 characters and include a letter and a number';
    }

    if (formData.password !== formData.passwordConfirm) {
      newErrors.passwordConfirm = 'Passwords do not match';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    const latitudeNumber = Number(formData.latitude);
    const longitudeNumber = Number(formData.longitude);

    if (!formData.latitude.trim()) {
      newErrors.latitude = 'Latitude is required';
    } else if (
      Number.isNaN(latitudeNumber) ||
      latitudeNumber < -90 ||
      latitudeNumber > 90
    ) {
      newErrors.latitude = 'Latitude must be between -90 and 90';
    }

    if (!formData.longitude.trim()) {
      newErrors.longitude = 'Longitude is required';
    } else if (
      Number.isNaN(longitudeNumber) ||
      longitudeNumber < -180 ||
      longitudeNumber > 180
    ) {
      newErrors.longitude = 'Longitude must be between -180 and 180';
    }

    return newErrors;
  };

  const handleRegister = async () => {
    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          latitude: Number(formData.latitude),
          longitude: Number(formData.longitude),
          role: formData.role
        })
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Registration failed', data.error || 'Please try again');
        setIsSubmitting(false);
        return;
      }

      Alert.alert('Success', 'Registration successful');

      setIsSubmitting(false);
      router.replace('/login');
    } catch (error) {
      console.log('Register error:', error);
      setIsSubmitting(false);
      Alert.alert('Server error', 'Could not connect to the server');
    }
  };
  // Reusable helper style to keep JSX clean
  const helperTextStyle = { fontSize: 12, color: COLORS.textMuted, marginTop: 4, marginBottom: 8 };
  const errorTextStyle = { color: 'red', fontSize: 12, marginTop: 4, marginBottom: 8 };


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.logoText}>O(1) Orders</Text>
          <Text style={styles.subtitle}>Create your account.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: dan123"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
            value={formData.username}
            onChangeText={value => updateField('username', value)}
          />
          {errors.username ? (
          <Text style={{ errorTextStyle }}>{errors.username}</Text>
          ) : (
            <Text style={{ helperTextStyle }}> Must be lowercase letters and numbers only</Text>
          )}
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Dan Cohen"
            placeholderTextColor={COLORS.textMuted}
            value={formData.name}
            onChangeText={value => updateField('name', value)}
          />
          {errors.name ? <Text style={{ errorTextStyle }}>{errors.name}</Text> : null}

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
            value={formData.password}
            onChangeText={value => updateField('password', value)}
          />
          {errors.password ? (
            <Text style={{ errorTextStyle }}>{errors.password}</Text>
          ) : (
            <Text style={{ helperTextStyle }}> Must be at least 8 characters and include at least one letter and a number</Text>
          ) }

          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Confirm password"
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
            value={formData.passwordConfirm}
            onChangeText={value => updateField('passwordConfirm', value)}
          />
          {errors.passwordConfirm ? <Text style={{ color: 'red' }}>{errors.passwordConfirm}</Text> : null}

          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            // placeholder="0501234567"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
            value={formData.phone}
            onChangeText={value => updateField('phone', value)}
          />
          {errors.phone ? <Text style={{ color: 'red' }}>{errors.phone}</Text> : null}

          <Text style={styles.label}>Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Foo Street 123, Tel Aviv"
            placeholderTextColor={COLORS.textMuted}
            value={formData.address}
            onChangeText={value => updateField('address', value)}
          />
          {errors.address ? <Text style={{ color: 'red' }}>{errors.address}</Text> : null}

          <Text style={styles.label}>Latitude</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 32.0853"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={formData.latitude}
            onChangeText={value => updateField('latitude', value)}
          />
          {errors.latitude ? (
            <Text style={errorTextStyle}>{errors.latitude}</Text>
          ) : (
            <Text style={helperTextStyle}>Must be between -90 and 90.</Text>
          )}

          <Text style={styles.label}>Longitude</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 34.7818"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={formData.longitude}
            onChangeText={value => updateField('longitude', value)}
          />
          {errors.longitude ? (
            <Text style={errorTextStyle}>{errors.longitude}</Text>
          ) : (
            <Text style={helperTextStyle}>Must be between -180 and 180.</Text>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 15 }}>
            <Switch
              value={formData.role === 'admin'}
              onValueChange={value =>
                updateField('role', value ? 'admin' : 'customer')
              }
            />
            <Text style={[styles.label, { marginLeft: 10 }]}>
              Register as Admin
            </Text>
          </View>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleRegister}
            disabled={isSubmitting}
          >
            <Text style={styles.loginButtonText}>
              {isSubmitting ? 'Signing Up...' : 'Sign Up'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/login')}>
              <Text style={styles.registerText}>Log In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}