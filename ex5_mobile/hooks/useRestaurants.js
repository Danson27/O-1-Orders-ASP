import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = 'http://10.0.2.2:3000';
// Android emulator: http://10.0.2.2:3000
// Web: http://localhost:3000
// Real phone: http://YOUR_COMPUTER_IP:3000

export const useRestaurants = (searchQuery, filterKosher, sortBy) => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationMessage, setLocationMessage] = useState('');

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setLocationMessage('');
  
      const response = await fetch(`${API_BASE}/api/restaurants`);
      const data = await response.json();
  
      if (!response.ok) {
        console.log('Failed to fetch restaurants:', data);
        setLocationMessage('Could not load restaurants from server.');
        setRestaurants([]);
        return;
      }
  
      const restaurantList = Array.isArray(data)
        ? data
        : data.restaurants || data.data || [];
  
      const savedUser = await AsyncStorage.getItem('user');
      const user = savedUser ? JSON.parse(savedUser) : null;
  
      const userLatitude = user?.latitude;
      const userLongitude = user?.longitude;
  
      const restaurantsWithDistance = restaurantList.map(restaurant => ({
        ...restaurant,
        distanceKm: calculateDistanceKm(
          userLatitude,
          userLongitude,
          restaurant.latitude,
          restaurant.longitude
        )
      }));
  
      setRestaurants(restaurantsWithDistance);
    } catch (error) {
      console.log('Fetch restaurants error:', error);
      setLocationMessage('Could not connect to server.');
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  // Reload restaurants every time Home screen is opened/focused
  useFocusEffect(
    useCallback(() => {
      fetchRestaurants();
    }, [])
  );

  const processedRestaurants = [...restaurants]
    .filter(restaurant => {
      const name = restaurant.name || '';
      const address = restaurant.address || '';
      const query = (searchQuery || '').toLowerCase();

      return (
        name.toLowerCase().includes(query) ||
        address.toLowerCase().includes(query)
      );
    })
    .filter(restaurant => {
      if (!filterKosher) {
        return true;
      }

      return restaurant.isKosher === true;
    })
    .sort((a, b) => {
      if (sortBy === 'distance') {
        const distanceA = a.distanceKm ?? Number.MAX_SAFE_INTEGER;
        const distanceB = b.distanceKm ?? Number.MAX_SAFE_INTEGER;

        return distanceA - distanceB;
      }

      if (sortBy === 'ratingDesc') {
        return Number(b.averageRating || 0) - Number(a.averageRating || 0);
      }

      if (sortBy === 'ratingAsc') {
        return Number(a.averageRating || 0) - Number(b.averageRating || 0);
      }

      return 0;
    });
     
  return {
    processedRestaurants,
    loading,
    locationMessage
  };
};

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (
    lat1 === null || lat1 === undefined ||
    lon1 === null || lon1 === undefined ||
    lat2 === null || lat2 === undefined ||
    lon2 === null || lon2 === undefined
  ) {
    return null;
  }

  const earthRadiusKm = 6371;

  const dLat = (Number(lat2) - Number(lat1)) * Math.PI / 180;
  const dLon = (Number(lon2) - Number(lon1)) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(Number(lat1) * Math.PI / 180) *
      Math.cos(Number(lat2) * Math.PI / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
}