import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE } from '../config/api';
import { styles } from '../styles/profile.styles'; // Reusing profile styles for simplicity
import { COLORS } from '../styles/Theme';

export default function History() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const fetchMyOrders = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('userId');

      const response = await fetch(`${API_BASE}/api/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'user-id': String(userId)
        }
      });

      const data = await response.json();
      if (response.ok) {
        // THE FIX: Force the list to only show orders matching this user's ID
        const myPersonalOrders = data.filter(order => String(order.userId) === String(userId));
        
        // Sort newest first
        setOrders(myPersonalOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      }
    } catch (error) {
      console.log('Fetch history error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: 50 }]}>
        <Stack.Screen options={{ headerBackTitle: 'Back' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 15 }}>
          <Text style={{ fontSize: 24, color: COLORS.primary }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.sectionTitle}>My Order History</Text>
      </View>

      {orders.length === 0 ? (
        <Text>You have no past orders.</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item._id)}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={{
              backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15,
              shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2
            }}>
              <Text style={{ fontWeight: 'bold', fontSize: 16 }}>Order #{item._id.slice(-6).toUpperCase()}</Text>
              <Text style={{ color: COLORS.textMuted, marginTop: 5 }}>Status: 
                <Text style={{ color: item.status === 'pending' ? 'orange' : 'green', fontWeight: 'bold' }}>
                  {' '}{item.status.toUpperCase()}
                </Text>
              </Text>
              <Text style={{ marginTop: 5 }}>Total: ${item.total?.toFixed(2)}</Text>
              <Text style={{ color: '#aaa', fontSize: 12, marginTop: 10 }}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}