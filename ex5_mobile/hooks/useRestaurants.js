import { useState, useEffect } from 'react';

export const useRestaurants = (searchQuery, filterKosher, sortBy) => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationMessage, setLocationMessage] = useState('');

  useEffect(() => {
    // TEMPORARY BYPASS: Injecting mock data for frontend development
    const fetchMockData = () => {
      const mockData = [
        {
          id: 1,
          name: "O(1) Burgers",
          address: "123 Main St",
          averageRating: 4.8,
          reviews: 124,
          isKosher: true,
          distanceKm: 2.5
        },
        {
          id: 2,
          name: "Deadlock Pizza",
          address: "456 Tech Ave",
          averageRating: 4.5,
          reviews: 89,
          isKosher: false,
          distanceKm: 1.2
        },
        {
          id: 3,
          name: "Mutex Shawarma",
          address: "789 Algorithm Blvd",
          averageRating: 4.2,
          reviews: 256,
          isKosher: true,
          distanceKm: 4.0
        },
        {
          id: 4,
          name: "Cache Sushi",
          address: "101 Memory Lane",
          averageRating: 4.9,
          reviews: 412,
          isKosher: false,
          distanceKm: 0.8
        }
      ];

      setRestaurants(mockData);
      setLocationMessage('Offline Mode: Using Mock Data.');
      setLoading(false);
    };

    // Simulate a half-second network delay to test your loading UI
    setTimeout(fetchMockData, 500);
  }, []);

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

  return { processedRestaurants, loading, locationMessage };
};