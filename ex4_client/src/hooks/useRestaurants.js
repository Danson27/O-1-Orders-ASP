import { useState, useEffect } from 'react';
import { getDistanceKm, getCurrentUserIdFromToken } from '../utils/helpers';

// Define the Hook
// We pass in the 3 things this hook needs to know to filter the data correctly
export const useRestaurants = (searchQuery, filterKosher, sortBy) => {
  
  // Move the Data States here
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationMessage, setLocationMessage] = useState('');

  // Move the entire fetch useEffect here
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const currentUserId = getCurrentUserIdFromToken();

        if (!token || !currentUserId) {
          setLocationMessage('No logged-in user found.');
          setLoading(false);
          return;
        }
    
        const [userRes, restaurantsRes] = await Promise.all([
          fetch(`http://localhost:3000/api/users/${currentUserId}`, {
            headers: { 'Authorization': `Bearer ${token}`, 'user-id': currentUserId }
          }),
          fetch('http://localhost:3000/api/restaurants')
        ]);

        const user = await userRes.json();
        const restaurantsData = await restaurantsRes.json();

        const userLatitude = Number(user.latitude);
        const userLongitude = Number(user.longitude);

        if (Number.isNaN(userLatitude) || Number.isNaN(userLongitude)) {
          setLocationMessage('No valid delivery coordinates found for this user.');
          setRestaurants(restaurantsData);
          return;
        }

        const restaurantsWithDistance = restaurantsData.map((restaurant) => {
          const restLat = Number(restaurant.latitude);
          const restLon = Number(restaurant.longitude);
          if (Number.isNaN(restLat) || Number.isNaN(restLon)) {
            return { ...restaurant, distanceKm: null };
          }
          return {
            ...restaurant,
            distanceKm: getDistanceKm(userLatitude, userLongitude, restLat, restLon)
          };
        });

        setRestaurants(restaurantsWithDistance);
      } catch (error) {
        setLocationMessage('Could not calculate distances. Showing default order.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 5. Move the Sorting Pipeline here
  const processedRestaurants = restaurants
    .filter(restaurant => restaurant.name.toLowerCase().includes((searchQuery || '').toLowerCase()))
    .filter(restaurant => filterKosher ? restaurant.isKosher : true)
    .sort((a, b) => {
      if (sortBy === 'distance') {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      } else if (sortBy === 'ratingDesc') {
        return (b.averageRating || 0) - (a.averageRating || 0);
      } else if (sortBy === 'ratingAsc') {
        return (a.averageRating || 0) - (b.averageRating || 0);
      }
      return 0;
    });

  // 6. Return the finalized data back to the UI!
  return { processedRestaurants, loading, locationMessage };
};