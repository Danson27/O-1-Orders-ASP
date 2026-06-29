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
  Switch,
  Image
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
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
    profilePic: null,
    role: 'customer'
  });

  const [useDefaultPic, setUseDefaultPic] = useState(false);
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

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Please allow access to your photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8
    });

    if (!result.canceled) {
      const selectedImage = result.assets[0];

      setFormData(prev => ({
        ...prev,
        profilePic: selectedImage
      }));

      setUseDefaultPic(false);

      if (errors.profilePic) {
        setErrors(prev => ({
          ...prev,
          profilePic: null
        }));
      }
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
      newErrors.password =
        'Password must be at least 8 characters and include a letter and a number';
    }

    if (formData.password !== formData.passwordConfirm) {
      newErrors.passwordConfirm = 'Passwords do not match';
    }

    if (!useDefaultPic && !formData.profilePic) {
      newErrors.profilePic =
        'Please choose a profile picture or use the default option';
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
      const submitData = new FormData();

      submitData.append('username', formData.username);
      submitData.append('password', formData.password);
      submitData.append('name', formData.name);
      submitData.append('phone', formData.phone);
      submitData.append('address', formData.address);
      submitData.append('latitude', String(formData.latitude));
      submitData.append('longitude', String(formData.longitude));
      submitData.append('role', formData.role);

      if (!useDefaultPic && formData.profilePic) {
        submitData.append('profilePic', {
          uri: formData.profilePic.uri,
          name: formData.profilePic.fileName || 'profile.jpg',
          type: formData.profilePic.mimeType || 'image/jpeg'
        });
      }

      const response = await fetch(`${API_BASE}/api/users`, {
        method: 'POST',
        body: submitData
      });

      const text = await response.text();

      console.log('Register status:', response.status);
      console.log('Register response text:', text);
      
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.log('Response is not JSON:', parseError);
      }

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
      Alert.alert('Server error', error.message || 'Could not connect to the server');    }
  };

  const helperTextStyle = {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 8
  };

  const errorTextStyle = {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 8
  };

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
            <Text style={errorTextStyle}>{errors.username}</Text>
          ) : (
            <Text style={helperTextStyle}>
              Must be lowercase letters and numbers only
            </Text>
          )}

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Dan Cohen"
            placeholderTextColor={COLORS.textMuted}
            value={formData.name}
            onChangeText={value => updateField('name', value)}
          />
          {errors.name ? (
            <Text style={errorTextStyle}>{errors.name}</Text>
          ) : null}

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
            <Text style={errorTextStyle}>{errors.password}</Text>
          ) : (
            <Text style={helperTextStyle}>
              Must be at least 8 characters and include at least one letter and a number
            </Text>
          )}

          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Confirm password"
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
            value={formData.passwordConfirm}
            onChangeText={value => updateField('passwordConfirm', value)}
          />
          {errors.passwordConfirm ? (
            <Text style={errorTextStyle}>{errors.passwordConfirm}</Text>
          ) : null}

          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
            value={formData.phone}
            onChangeText={value => updateField('phone', value)}
          />
          {errors.phone ? (
            <Text style={errorTextStyle}>{errors.phone}</Text>
          ) : null}

          <Text style={styles.label}>Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Foo Street 123, Tel Aviv"
            placeholderTextColor={COLORS.textMuted}
            value={formData.address}
            onChangeText={value => updateField('address', value)}
          />
          {errors.address ? (
            <Text style={errorTextStyle}>{errors.address}</Text>
          ) : null}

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

          <View style={{ marginTop: 20 }}>
            <Text style={styles.label}>Profile Picture</Text>

            {formData.profilePic && !useDefaultPic ? (
              <Image
                source={{ uri: formData.profilePic.uri }}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  alignSelf: 'center',
                  marginBottom: 10
                }}
              />
            ) : (
              <View
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: COLORS.primary,
                  alignSelf: 'center',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10
                }}
              >
                <Text style={{ color: 'white', fontSize: 32 }}>👤</Text>
              </View>
            )}

            <TouchableOpacity style={styles.loginButton} onPress={pickImage}>
              <Text style={styles.loginButtonText}>Choose Picture</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ marginTop: 10, alignItems: 'center' }}
              onPress={() => {
                setUseDefaultPic(true);
                setFormData(prev => ({
                  ...prev,
                  profilePic: null
                }));

                if (errors.profilePic) {
                  setErrors(prev => ({
                    ...prev,
                    profilePic: null
                  }));
                }
              }}
            >
              <Text style={styles.registerText}>Use Default Picture</Text>
            </TouchableOpacity>

            {errors.profilePic ? (
              <Text style={errorTextStyle}>{errors.profilePic}</Text>
            ) : null}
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