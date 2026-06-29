import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useRestaurantMenu } from '../../hooks/useRestaurantMenu';
import { useCart } from '../../context/CartContext';
import { styles } from '../../styles/id.styles';
import { COLORS } from '../../styles/Theme';

export default function RestaurantMenu() {
  const { id } = useLocalSearchParams(); 
  const router = useRouter();
  const { restaurant, products, loading } = useRestaurantMenu(id);
  
  // 2. Grab our global cart actions!
  const { cart, addToCart } = useCart();

  // Calculate total items in cart to show on the floating button
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Dynamically set the header title! 
        This tells Expo Router to override the default "restaurant/[id]" 
        with the actual name once the data loads. 
      */}
      <Stack.Screen 
        options={{ 
          title: restaurant?.name || 'Restaurant Details',
          headerTitleAlign: 'center',
          headerBackTitle: 'Back',
          headerStyle: { backgroundColor: COLORS.background },
          headerTitleStyle: { color: COLORS.text, fontSize: 20, fontWeight: 'bold' },
        }} 
      />

      <View style={styles.header}>
        {/* <Text style={styles.title}>{restaurant?.name}</Text> */}
        <Text style={styles.subtitle}>⭐ {restaurant?.averageRating} • 📍 {restaurant?.address}</Text>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item._id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.flatListContent}
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productDesc}>{item.description}</Text>
              <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
            </View>
            
            {/* 3. Wire up the add button! */}
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => addToCart(item, restaurant)} 
            >
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* 4. FLOATING CART BUTTON (Only shows if cart has items) */}
      {cartItemCount > 0 && (
        <TouchableOpacity 
          style={styles.floatingCartButton}
          onPress={() => router.push('/orders')}
        >
          <Text style={styles.floatingCartText}>
            View Cart ({cartItemCount} item{cartItemCount > 1 ? 's' : ''})
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}