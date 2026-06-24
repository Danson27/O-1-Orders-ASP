import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = 'http://10.0.2.2:3000';
// Android emulator: http://10.0.2.2:3000
// Web: http://localhost:3000
// Real phone: http://YOUR_COMPUTER_IP:3000

export const useRestaurantMenu = (id) => {
  const [restaurant, setRestaurant] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurantMenu();
  }, [id]);

  const fetchRestaurantMenu = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('userId');

      const headers = {
        Authorization: `Bearer ${token}`,
        'user-id': String(userId)
      };

      const restaurantResponse = await fetch(
        `${API_BASE}/api/restaurants/${id}`,
        {
          headers
        }
      );

      const restaurantData = await restaurantResponse.json();

      if (!restaurantResponse.ok) {
        console.log('Failed to fetch restaurant:', restaurantData);
        setRestaurant(null);
        setProducts([]);
        return;
      }

      setRestaurant(restaurantData);

      const productsResponse = await fetch(
        `${API_BASE}/api/restaurants/${id}/products`,
        {
          headers
        }
      );

      const productsData = await productsResponse.json();

      if (!productsResponse.ok) {
        console.log('Failed to fetch products:', productsData);
        setProducts([]);
        return;
      }

      const productList = Array.isArray(productsData)
        ? productsData
        : productsData.products || productsData.data || [];

      setProducts(productList);
    } catch (error) {
      console.log('Restaurant menu error:', error);
      setRestaurant(null);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    restaurant,
    products,
    loading
  };
};