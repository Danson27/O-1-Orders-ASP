// src/utils/helpers.js

/**
 * Calculates the distance between two coordinates in kilometers using the Haversine formula.
 */
export function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Extracts and decodes the user ID from the JWT stored in localStorage.
 */
export function getCurrentUserIdFromToken() {
  const token = localStorage.getItem('token');

  if (!token) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // Checks for various ID formats depending on how the backend packs it
    return payload.userId || payload.id || payload._id; 
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
}