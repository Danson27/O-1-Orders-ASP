import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Switch,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { styles } from '../styles/admin.styles';
import { COLORS } from '../styles/Theme';

const API_BASE = 'http://10.0.2.2:3000';
// Android emulator: http://10.0.2.2:3000
// Web: http://localhost:3000
// Real phone: http://YOUR_COMPUTER_IP:3000

export default function AdminDashboard() {
  const router = useRouter();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create restaurant states
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newLatitude, setNewLatitude] = useState('');
  const [newLongitude, setNewLongitude] = useState('');
  const [newRating, setNewRating] = useState('');
  const [newReviews, setNewReviews] = useState('');
  const [newIsKosher, setNewIsKosher] = useState(false);

  // Create product states
  const [targetRestId, setTargetRestId] = useState('');
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDesc, setProductDesc] = useState('');

  useEffect(() => {
    checkAdminAndLoadRestaurants();
  }, []);

  const getAuthData = async () => {
    const token = await AsyncStorage.getItem('token');
    const userId = await AsyncStorage.getItem('userId');

    return { token, userId };
  };

  const checkAdminAndLoadRestaurants = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('user');

      if (!savedUser) {
        router.replace('/login');
        return;
      }

      const user = JSON.parse(savedUser);

      if (user.role !== 'admin') {
        Alert.alert('Access denied', 'Only admins can open this page');
        router.replace('/(tabs)');
        return;
      }

      await fetchRestaurants();
    } catch (error) {
      console.log('Admin load error:', error);
      Alert.alert('Error', 'Could not load admin page');
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurants = async () => {
    try {
      const { token, userId } = await getAuthData();

      const response = await fetch(`${API_BASE}/api/restaurants`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'user-id': String(userId)
        }
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Error', data.error || 'Could not fetch restaurants');
        return;
      }

      setRestaurants(data);
    } catch (error) {
      console.log('Fetch restaurants error:', error);
      Alert.alert('Server error', 'Could not connect to server');
    }
  };

  const handleAddRestaurant = async () => {
    if (!newName.trim() || !newAddress.trim()) {
      Alert.alert('Missing fields', 'Restaurant name and address are required');
      return;
    }
    const ratingNumber = Number(newRating);
    const reviewsNumber = Number(newReviews);

    if (newRating && (Number.isNaN(ratingNumber) || ratingNumber < 0 || ratingNumber > 5)) {
      Alert.alert('Invalid rating', 'Rating must be a number between 0 and 5');
      return;
    }
    
    if (newReviews && (Number.isNaN(reviewsNumber) || reviewsNumber < 0)) {
      Alert.alert('Invalid reviews', 'Reviews must be a positive number');
      return;
    }
    try {
      const { token, userId } = await getAuthData();

      const payload = {
        name: newName,
        address: newAddress,
        latitude: newLatitude ? Number(newLatitude) : null,
        longitude: newLongitude ? Number(newLongitude) : null,
        averageRating: newRating ? ratingNumber : 0,
        reviews: newReviews ? reviewsNumber : 0,
        isKosher: newIsKosher,
        products: []
      };

      const response = await fetch(`${API_BASE}/api/restaurants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'user-id': String(userId)
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        Alert.alert('Failed', data?.error || 'Could not create restaurant');
        return;
      }

      Alert.alert('Success', `Restaurant "${newName}" created`);

      setNewName('');
      setNewAddress('');
      setNewLatitude('');
      setNewLongitude('');
      setNewRating('');
      setNewReviews('');
      setNewIsKosher(false);

      await fetchRestaurants();
    } catch (error) {
      console.log('Create restaurant error:', error);
      Alert.alert('Server error', 'Could not connect to server');
    }
  };

  const handleAddProduct = async () => {
    if (!targetRestId) {
      Alert.alert('Missing restaurant', 'Please choose a restaurant first');
      return;
    }

    if (!productName.trim() || !productPrice.trim() || !productDesc.trim()) {
      Alert.alert('Missing fields', 'Product name, price and description are required');
      return;
    }

    try {
      const { token, userId } = await getAuthData();

      const response = await fetch(
        `${API_BASE}/api/restaurants/${targetRestId}/products`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'user-id': String(userId)
          },
          body: JSON.stringify({
            name: productName,
            price: Number(productPrice),
            description: productDesc
          })
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        Alert.alert('Failed', data?.error || 'Could not add product');
        return;
      }

      Alert.alert('Success', `Product "${productName}" added`);

      setTargetRestId('');
      setProductName('');
      setProductPrice('');
      setProductDesc('');

      await fetchRestaurants();
    } catch (error) {
      console.log('Add product error:', error);
      Alert.alert('Server error', 'Could not connect to server');
    }
  };

  const handleDeleteRestaurant = async (id) => {
    try {
      const { token, userId } = await getAuthData();

      const response = await fetch(`${API_BASE}/api/restaurants/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'user-id': String(userId)
        }
      });

      if (!response.ok) {
        Alert.alert('Failed', 'Could not delete restaurant');
        return;
      }

      if (String(targetRestId) === String(id)) {
        setTargetRestId('');
      }

      await fetchRestaurants();
    } catch (error) {
      console.log('Delete restaurant error:', error);
      Alert.alert('Server error', 'Could not connect to server');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text>Loading admin dashboard...</Text>
      </View>
    );
  }

  const selectedRestaurant = restaurants.find(
    restaurant => String(restaurant.id) === String(targetRestId)
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.mainTitle}>System Admin Panel</Text>
        </View>

        {/* Create Restaurant */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Create New Restaurant</Text>

          <TextInput
            style={styles.inputField}
            placeholder="Restaurant Name"
            placeholderTextColor={COLORS.textMuted}
            value={newName}
            onChangeText={setNewName}
          />

          <TextInput
            style={styles.inputField}
            placeholder="Address"
            placeholderTextColor={COLORS.textMuted}
            value={newAddress}
            onChangeText={setNewAddress}
          />

          <TextInput
            style={styles.inputField}
            placeholder="Latitude, example: 32.0853"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={newLatitude}
            onChangeText={setNewLatitude}
          />

          <TextInput
            style={styles.inputField}
            placeholder="Longitude, example: 34.7818"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={newLongitude}
            onChangeText={setNewLongitude}
          />

          <TextInput
            style={styles.inputField}
            placeholder="Rating, example: 4.5"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={newRating}
            onChangeText={setNewRating}
          />

          <TextInput
            style={styles.inputField}
            placeholder="Reviews count"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={newReviews}
            onChangeText={setNewReviews}
          />

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Kosher</Text>
            <Switch
              value={newIsKosher}
              onValueChange={setNewIsKosher}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
            />
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleAddRestaurant}>
            <Text style={styles.submitBtnText}>Create Restaurant</Text>
          </TouchableOpacity>
        </View>

        {/* Add Product */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Add Product to Restaurant</Text>

          <Text style={styles.toggleLabel}>Choose Restaurant</Text>

          {restaurants.length === 0 ? (
            <Text style={styles.itemAddressText}>No restaurants yet.</Text>
          ) : (
            restaurants.map(rest => (
              <TouchableOpacity
                key={rest.id}
                style={[
                  styles.dataRow,
                  targetRestId === String(rest.id) && {
                    borderColor: COLORS.primary,
                    borderWidth: 2
                  }
                ]}
                onPress={() => setTargetRestId(String(rest.id))}
              >
                <View style={styles.itemInfo}>
                  <Text style={styles.itemNameText}>{rest.name}</Text>
                  <Text style={styles.itemAddressText}>{rest.address}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}

          {selectedRestaurant ? (
            <Text style={styles.kosherBadgeText}>
              Selected: {selectedRestaurant.name}
            </Text>
          ) : null}

          <TextInput
            style={styles.inputField}
            placeholder="Product Name"
            placeholderTextColor={COLORS.textMuted}
            value={productName}
            onChangeText={setProductName}
          />

          <TextInput
            style={styles.inputField}
            placeholder="Price"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={productPrice}
            onChangeText={setProductPrice}
          />

          <TextInput
            style={styles.inputField}
            placeholder="Description"
            placeholderTextColor={COLORS.textMuted}
            value={productDesc}
            onChangeText={setProductDesc}
          />

          <TouchableOpacity style={styles.submitBtn} onPress={handleAddProduct}>
            <Text style={styles.submitBtnText}>Add Product</Text>
          </TouchableOpacity>
        </View>

        {/* Live Restaurants */}
        <Text style={styles.sectionHeading}>
          Live Restaurants ({restaurants.length})
        </Text>

        <FlatList
          data={restaurants}
          keyExtractor={(item) => String(item.id)}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.dataRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemNameText}>{item.name}</Text>
                <Text style={styles.itemAddressText}>{item.address}</Text>

                {item.isKosher && (
                  <Text style={styles.kosherBadgeText}>✡️ Kosher Certified</Text>
                )}

                <Text style={styles.itemAddressText}>
                  Products: {item.products ? item.products.length : 0}
                </Text>

                {item.products && item.products.length > 0 ? (
                  item.products.map(product => (
                    <Text key={product.id} style={styles.itemAddressText}>
                      • {product.name} - ₪{product.price}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.itemAddressText}>No products yet</Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDeleteRestaurant(item.id)}
              >
                <Text style={styles.deleteBtnText}>Drop</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}