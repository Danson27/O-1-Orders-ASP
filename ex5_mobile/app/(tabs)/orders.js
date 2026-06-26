import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useCart } from '../../context/CartContext';
import { styles } from '../../styles/orders.styles';

export default function Orders() {
  // Grab the cart data and the clearCart function from our global engine
  const { cart, clearCart } = useCart();

  // Calculate the total price in O(N) time where N is cart items
  const totalAmount = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  const handleCheckout = () => {
    // Simulate a successful checkout
    Alert.alert(
      'Order Placed! 🎉', 
      'Your order has been processed in O(1) time. Dan\'s backend would normally handle this!',
      [{ text: 'Awesome', onPress: () => clearCart() }] // Clear the cart when they click Awesome
    );
  };

  // If the cart is empty, show a nice empty state
  if (cart.length === 0) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.emptyEmoji}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>Go add some Binary Beverages!</Text>
      </View>
    );
  }

  // If we have items, render the checkout list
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

      {/* Checkout Footer */}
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