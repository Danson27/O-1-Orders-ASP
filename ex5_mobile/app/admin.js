import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  Switch, KeyboardAvoidingView, Platform, Alert,
  ActivityIndicator, ScrollView, Modal
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { styles } from '../styles/admin.styles';
import { COLORS } from '../styles/Theme';
import { API_BASE } from '../config/api';

export default function AdminDashboard() {
  const router = useRouter();

  const [restaurants, setRestaurants] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]); // <-- Added Orders State
  const [loading, setLoading] = useState(true);

  // Restaurant states
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newLatitude, setNewLatitude] = useState('');
  const [newLongitude, setNewLongitude] = useState('');
  const [newRating, setNewRating] = useState('');
  const [newReviews, setNewReviews] = useState('');
  const [newIsKosher, setNewIsKosher] = useState(false);

  // Product states
  const [targetRestId, setTargetRestId] = useState('');
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDesc, setProductDesc] = useState('');

  const [editRestModal, setEditRestModal] = useState(false);
  const [editingRest, setEditingRest] = useState(null);

  const [editProdModal, setEditProdModal] = useState(false);
  const [editingProd, setEditingProd] = useState(null);

  useEffect(() => {
    checkAdminAndLoadData();
  }, []);

  const getAuthData = async () => {
    const token = await AsyncStorage.getItem('token');
    const userId = await AsyncStorage.getItem('userId');
    return { token, userId };
  };

  const checkAdminAndLoadData = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('user');
      if (!savedUser) return router.replace('/login');

      const user = JSON.parse(savedUser);
      if (user.role !== 'admin') {
        Alert.alert('Access denied', 'Only admins can open this page');
        return router.replace('/(tabs)');
      }

      // Chain the fetches so orders know which restaurants belong to the admin
      const { userId } = await getAuthData();
      const myRests = await fetchRestaurants(userId);
      if (myRests) {
        await fetchOrders(myRests);
      }
    } catch (error) {
      setLoading(false);
    }
  };

  const fetchRestaurants = async (currentUserId) => {
    try {
      const { token } = await getAuthData();
      const response = await fetch(`${API_BASE}/api/restaurants`, {
        headers: { Authorization: `Bearer ${token}`, 'user-id': String(currentUserId) }
      });
      const data = await response.json();
      if (response.ok) {
        // FILTER: Only show restaurants created by THIS admin
        const myRestaurants = data.filter(r => String(r.ownerId) === String(currentUserId));
        setRestaurants(myRestaurants);
        setLoading(false);
        return myRestaurants;
      }
    } catch (error) {
      setLoading(false);
      return null;
    }
  };

  const fetchOrders = async (myRestaurantsList) => {
    try {
      const { token, userId } = await getAuthData();
      const response = await fetch(`${API_BASE}/api/orders`, {
        headers: { Authorization: `Bearer ${token}`, 'user-id': String(userId) }
      });
      const data = await response.json();
      if (response.ok) {
        // Extract the IDs of the restaurants this admin owns
        const myRestaurantIds = myRestaurantsList.map(r => String(r._id));
        
        // FILTER: Only show pending orders for THIS admin's restaurants
        const myPendingOrders = data.filter(o => 
          o.status === 'pending' && myRestaurantIds.includes(String(o.restaurantId))
        );
        setActiveOrders(myPendingOrders);
      }
    } catch (error) {
      console.log('Fetch orders error:', error);
    }
  };

  // --- NEW: ACCEPT ORDER ---
  const handleAcceptOrder = async (orderId) => {
    try {
      const { token, userId } = await getAuthData();
      const response = await fetch(`${API_BASE}/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'user-id': String(userId)
        },
        body: JSON.stringify({ status: 'preparing' }) // Moving to preparing status
      });

      if (response.ok) {
        Alert.alert('Success', 'Order sent to kitchen!');
        fetchOrders(restaurants); // Refresh the active orders list
      } else {
        // We are extracting the exact text the server sent back
        const errorText = await response.text(); 
        console.log("Backend rejection detail:", errorText);
        
        // This will pop up the REAL error on your iPhone
        Alert.alert('Backend Says:', errorText.substring(0, 150)); 
      }
    } catch (error) {
      Alert.alert('Error', 'Server connection failed');
    }
  };

  const handleAddRestaurant = async () => {
    // ... skipping validation checks for brevity, but they are preserved in logic
    if (!newName.trim() || !newAddress.trim()) {
      Alert.alert('Missing fields', 'Restaurant name and address are required');
      return;
    }
    try {
      const { token, userId } = await getAuthData();
      const payload = {
        name: newName, address: newAddress,
        latitude: newLatitude ? Number(newLatitude) : null,
        longitude: newLongitude ? Number(newLongitude) : null,
        averageRating: newRating ? Number(newRating) : 0,
        reviews: newReviews ? Number(newReviews) : 0,
        isKosher: newIsKosher, products: []
      };

      const response = await fetch(`${API_BASE}/api/restaurants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'user-id': String(userId) },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        Alert.alert('Success', `Restaurant created`);
        setNewName(''); setNewAddress(''); setNewLatitude(''); setNewLongitude('');
        setNewRating(''); setNewReviews(''); setNewIsKosher(false);

        await fetchRestaurants(userId);
      }
    } catch (error) {
      Alert.alert('Server error', 'Could not connect to server');
    }
  };

  const handleAddProduct = async () => {
    if (!targetRestId || !productName.trim() || !productPrice.trim()) return;
    try {
      const { token, userId } = await getAuthData();
      const response = await fetch(`${API_BASE}/api/restaurants/${targetRestId}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'user-id': String(userId) },
        body: JSON.stringify({ name: productName, price: Number(productPrice), description: productDesc })
      });

      if (response.ok) {
        Alert.alert('Success', `Product added`);
        setTargetRestId(''); setProductName(''); setProductPrice(''); setProductDesc('');

        await fetchRestaurants(userId);
      }
    } catch (error) {
      Alert.alert('Server error', 'Could not connect to server');
    }
  };

  const handleDeleteRestaurant = async (id) => {
    try {
      const { token, userId } = await getAuthData();
      const response = await fetch(`${API_BASE}/api/restaurants/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, 'user-id': String(userId) }
      });
      if (response.ok) await fetchRestaurants(userId);
    } catch (error) {
      Alert.alert('Server error', 'Could not connect to server');
    }
  };

  const submitEditRestaurant = async () => {
    try {
      const { token, userId } = await getAuthData();
      
      // Clean the payload so strings from the text inputs become actual numbers
      const payload = {
        name: editingRest.name,
        address: editingRest.address,
        latitude: Number(editingRest.latitude),
        longitude: Number(editingRest.longitude),
        averageRating: Number(editingRest.averageRating),
        reviews: Number(editingRest.reviews),
        isKosher: Boolean(editingRest.isKosher)
      };

      const response = await fetch(`${API_BASE}/api/restaurants/${editingRest._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'user-id': String(userId) },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        Alert.alert('Success', 'Restaurant updated!');
        setEditRestModal(false);
        await fetchRestaurants(userId);
      } else {
        // THE CHEAT CODE: Reveal the exact backend error
        const errorText = await response.text();
        Alert.alert('Backend Says:', errorText);
      }
    } catch (error) { 
      Alert.alert('Network Error', 'Failed to connect to server'); 
    }
  };

  const handleDeleteProduct = async (restId, productId) => {
    try {
      const { token, userId } = await getAuthData();
      const response = await fetch(`${API_BASE}/api/restaurants/${restId}/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, 'user-id': String(userId) }
      });
      if (response.ok) await fetchRestaurants(userId);
    } catch (error) { Alert.alert('Error', 'Delete failed'); }
  };

  const submitEditProduct = async () => {
    try {
      const { token, userId } = await getAuthData();
      const response = await fetch(`${API_BASE}/api/restaurants/${editingProd.restId}/products/${editingProd._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'user-id': String(userId) },
        body: JSON.stringify({ 
          name: editingProd.name, 
          price: Number(editingProd.price), // Force it to be a number
          description: editingProd.description 
        })
      });

      if (response.ok) {
        Alert.alert('Success', 'Product updated!');
        setEditProdModal(false);
        await fetchRestaurants(userId);
      } else {
        // THE CHEAT CODE: Reveal the exact backend error
        const errorText = await response.text();
        Alert.alert('Backend Says:', errorText);
      }
    } catch (error) { 
      Alert.alert('Network Error', 'Failed to connect to server'); 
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

  const selectedRestaurant = restaurants.find(r => String(r._id) === String(targetRestId));

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.mainTitle}>System Admin Panel</Text>
        </View>

        {/* --- INCOMING ORDERS SECTION --- */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Incoming Orders ({activeOrders.length})</Text>
          
          {activeOrders.length === 0 ? (
            <Text style={styles.itemAddressText}>No pending orders right now.</Text>
          ) : (
            activeOrders.map(item => (
              <View key={item._id} style={styles.dataRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemNameText}>Order #{item._id.slice(-6).toUpperCase()}</Text>
                  <Text style={styles.itemAddressText}>Total: ${item.total?.toFixed(2)}</Text>
                  <Text style={{ color: 'orange', fontWeight: 'bold' }}>Status: {item.status}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.deleteBtn, { backgroundColor: COLORS.primary }]}
                  onPress={() => handleAcceptOrder(item._id)}
                >
                  <Text style={styles.deleteBtnText}>Accept</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Create Restaurant */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Create New Restaurant</Text>

          <TextInput style={styles.inputField} placeholder="Restaurant Name" value={newName} onChangeText={setNewName} />
          <TextInput style={styles.inputField} placeholder="Address" value={newAddress} onChangeText={setNewAddress} />
          <TextInput style={styles.inputField} placeholder="Latitude, example: 32.0853" keyboardType="numeric" value={newLatitude} onChangeText={setNewLatitude} />
          <TextInput style={styles.inputField} placeholder="Longitude, example: 34.7818" keyboardType="numeric" value={newLongitude} onChangeText={setNewLongitude} />
          <TextInput style={styles.inputField} placeholder="Rating, example: 4.5" keyboardType="numeric" value={newRating} onChangeText={setNewRating} />
          <TextInput style={styles.inputField} placeholder="Reviews count" keyboardType="numeric" value={newReviews} onChangeText={setNewReviews} />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 }}>
            <Text style={{ fontWeight: 'bold' }}>Kosher</Text>
            <Switch value={newIsKosher} onValueChange={setNewIsKosher} />
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleAddRestaurant}>
            <Text style={styles.submitBtnText}>Create Restaurant</Text>
          </TouchableOpacity>
        </View>

        {/* Add Product */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Add Product</Text>
          {restaurants.map(rest => (
            <TouchableOpacity key={rest._id} style={[styles.dataRow, targetRestId === String(rest._id) && { borderColor: COLORS.primary, borderWidth: 2 }]} onPress={() => setTargetRestId(String(rest._id))}>
              <Text style={styles.itemNameText}>{rest.name}</Text>
            </TouchableOpacity>
          ))}
          <TextInput style={styles.inputField} placeholder="Product Name" value={productName} onChangeText={setProductName} />
          <TextInput style={styles.inputField} placeholder="Price" keyboardType="numeric" value={productPrice} onChangeText={setProductPrice} />
          <TextInput style={styles.inputField} placeholder="Description" value={productDesc} onChangeText={setProductDesc} />
          <TouchableOpacity style={styles.submitBtn} onPress={handleAddProduct}>
            <Text style={styles.submitBtnText}>Add Product</Text>
          </TouchableOpacity>
        </View>

        {/* Live Restaurants */}
        <Text style={styles.sectionHeading}>Live Restaurants ({restaurants.length})</Text>
        <FlatList
          data={restaurants}
          keyExtractor={(item) => String(item._id)}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={[styles.panelCard, { marginBottom: 15 }]}>
              {/* Restaurant Header */}
              <View style={[styles.dataRow, { borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 10 }]}>
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemNameText, { fontSize: 18 }]}>{item.name}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: '#4b5563' }]} onPress={() => { setEditingRest(item); setEditRestModal(true); }}>
                    <Text style={styles.deleteBtnText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteRestaurant(item._id)}>
                    <Text style={styles.deleteBtnText}>Drop</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Products List inside Restaurant */}
              {item.products?.map(product => (
                  <View key={product._id} style={[styles.dataRow, { paddingVertical: 8 }]}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemNameText}>↳ {product.name}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: '#4b5563', paddingHorizontal: 10 }]} onPress={() => { setEditingProd({ ...product, restId: item._id }); setEditProdModal(true); }}>
                        <Text style={styles.deleteBtnText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.deleteBtn, { paddingHorizontal: 10 }]} onPress={() => handleDeleteProduct(item._id, product._id)}>
                        <Text style={styles.deleteBtnText}>Del</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
            </View>
          )}
        />

        {/* Modals */}
        {/* --- EDIT RESTAURANT MODAL --- */}
        <Modal visible={editRestModal} animationType="slide" transparent={true}>
          <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 }}>
            <View style={{ backgroundColor: '#fff', padding: 20, borderRadius: 10 }}>
              <Text style={styles.panelTitle}>Edit Restaurant</Text>
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5, marginTop: 5 }}>Name:</Text>
              <TextInput style={styles.inputField} placeholder="Name" value={editingRest?.name} onChangeText={t => setEditingRest({...editingRest, name: t})} />
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Address:</Text>
              <TextInput style={styles.inputField} placeholder="Address" value={editingRest?.address} onChangeText={t => setEditingRest({...editingRest, address: t})} />
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Latitude:</Text>
              <TextInput style={styles.inputField} placeholder="Latitude" keyboardType="numeric" value={String(editingRest?.latitude || '')} onChangeText={t => setEditingRest({...editingRest, latitude: t})} />
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Longitude:</Text>
              <TextInput style={styles.inputField} placeholder="Longitude" keyboardType="numeric" value={String(editingRest?.longitude || '')} onChangeText={t => setEditingRest({...editingRest, longitude: t})} />
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Rating:</Text>
              <TextInput style={styles.inputField} placeholder="Rating" keyboardType="numeric" value={String(editingRest?.averageRating || '')} onChangeText={t => setEditingRest({...editingRest, averageRating: t})} />
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Reviews:</Text>
              <TextInput style={styles.inputField} placeholder="Reviews" keyboardType="numeric" value={String(editingRest?.reviews || '')} onChangeText={t => setEditingRest({...editingRest, reviews: t})} />

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15, marginTop: 5 }}>
                <Text style={{ fontWeight: 'bold' }}>Kosher:</Text>
                <Switch value={!!editingRest?.isKosher} onValueChange={v => setEditingRest({...editingRest, isKosher: v})} />
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                <TouchableOpacity style={[styles.submitBtn, { flex: 1, marginRight: 10, backgroundColor: 'gray' }]} onPress={() => setEditRestModal(false)}>
                  <Text style={styles.submitBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.submitBtn, { flex: 1 }]} onPress={submitEditRestaurant}>
                  <Text style={styles.submitBtnText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* --- EDIT PRODUCT MODAL --- */}
        <Modal visible={editProdModal} animationType="slide" transparent={true}>
          <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 }}>
            <View style={{ backgroundColor: '#fff', padding: 20, borderRadius: 10 }}>
              <Text style={styles.panelTitle}>Edit Product</Text>
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5, marginTop: 5 }}>Product Name:</Text>
              <TextInput style={styles.inputField} placeholder="Name" value={editingProd?.name} onChangeText={t => setEditingProd({...editingProd, name: t})} />
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Price ($):</Text>
              <TextInput style={styles.inputField} placeholder="Price" keyboardType="numeric" value={String(editingProd?.price || '')} onChangeText={t => setEditingProd({...editingProd, price: Number(t)})} />
              
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Description:</Text>
              <TextInput style={styles.inputField} placeholder="Description" value={editingProd?.description} onChangeText={t => setEditingProd({...editingProd, description: t})} />
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                <TouchableOpacity style={[styles.submitBtn, { flex: 1, marginRight: 10, backgroundColor: 'gray' }]} onPress={() => setEditProdModal(false)}>
                  <Text style={styles.submitBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.submitBtn, { flex: 1 }]} onPress={submitEditProduct}>
                  <Text style={styles.submitBtnText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        
      </ScrollView>
    </KeyboardAvoidingView>
  );
}