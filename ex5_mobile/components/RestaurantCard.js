import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from '../styles/RestaurantCard.styles';

export default function RestaurantCard({ 
  name, 
  address, 
  averageRating, 
  reviews, 
  isKosher, 
  distanceKm,
  onPress 
}) {
  return (
    // TouchableOpacity makes the whole card clickable and gives a nice fade effect
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.cardBody}>
        
        <Text style={styles.title}>{name}</Text>

        {address ? (
          <Text style={styles.subtitle}>📍 {address}</Text>
        ) : null}

         {distanceKm !== null && distanceKm !== undefined ? (
           <Text style={styles.subtitle}>
             🚗 {Number(distanceKm).toFixed(1)} km away
           </Text>
         ) : (
           <Text style={styles.subtitle}>
             🚗 Distance unavailable
           </Text>
         )}

        <View style={styles.statsRow}>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>{averageRating} ★</Text>
          </View>
          <Text style={styles.reviewsText}>({reviews} reviews)</Text>
        </View>

        {isKosher ? (
          <View style={styles.kosherBadge}>
            <Text style={styles.kosherText}>Kosher</Text>
          </View>
        ) : null}

      </View>
    </TouchableOpacity>
  );
}