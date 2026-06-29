import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCart } from '../../context/CartContext';
import { styles } from '../../styles/orders.styles';
import { API_BASE } from '../../config/api';

export default function Orders() {
  const { cart, clearCart } = useCart();

  const totalAmount = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  const getAuthData = async () => {
    const token = await AsyncStorage.getItem('token');
    const userId = await AsyncStorage.getItem('userId');
    return { token, userId };
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    // Grab the restaurantId from the first item
    const currentRestaurantId = cart[0].restaurantId; 

    if (!currentRestaurantId) {
      Alert.alert('Error', 'Missing restaurant ID in cart.');
      return;
    }

    try {
      const { token, userId } = await getAuthData();

      const payload = {
        restaurantId: currentRestaurantId,
        items: cart.map(item => String(item._id)), // Send array of string IDs
        total: totalAmount
      };

      const response = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'user-id': String(userId)
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        Alert.alert('Checkout Failed', 'Something went wrong on the server');
        return;
      }

      Alert.alert(
        'Order Placed! 🎉', 
        'Your order is pending. Check your Order History in the Profile tab!',
        [{ text: 'Awesome', onPress: () => clearCart() }]
      );

    } catch (error) {
      Alert.alert('Server error', 'Could not connect to the server');
    }
  };

  // The Orders tab is just the Active Cart. If empty, it stays empty.
  // The user goes to Profile -> Order History to see past orders.
  if (cart.length === 0) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.emptyEmoji}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>Go add some Binary Beverages!</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Your Cart</Text>

      <FlatList
        data={cart}
        keyExtractor={(item, index) => `${item._id}-${index}`}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <View style={styles.itemDetails}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemRestaurant}>From: {item.restaurantName}</Text>
              <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
            </View>
            <View style={styles.quantityBadge}>
              <Text style={styles.quantityText}>x{item.quantity}</Text>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalAmount}>${totalAmount.toFixed(2)}</Text>
        </View>
        
        <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
          <Text style={styles.checkoutButtonText}>Place Order</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}