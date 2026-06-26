import { useState } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import RestaurantCard from '../../components/RestaurantCard';
import FilterBar from '../../components/FilterBar';
import { useRestaurants } from '../../hooks/useRestaurants';
import { styles } from '../../styles/index.styles';
import { useRouter } from 'expo-router';
import { COLORS } from '../../styles/Theme'; 

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(''); 
  const [sortBy, setSortBy] = useState('distance'); 
  const [filterKosher, setFilterKosher] = useState(false); 

  const { processedRestaurants, loading, locationMessage } = useRestaurants(searchQuery, filterKosher, sortBy);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading restaurants...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={processedRestaurants}
        keyExtractor={(item) => item._id.toString()}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <View>
            <FilterBar
              filterKosher={filterKosher}
              setFilterKosher={setFilterKosher}
              sortBy={sortBy}
              setSortBy={setSortBy}
            />
            {locationMessage ? (
              <View style={styles.locationMessageContainer}>
                <Text style={styles.locationMessageText}>{locationMessage}</Text>
              </View>
            ) : null}
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <RestaurantCard
              name={item.name}
              address={item.address}
              averageRating={item.averageRating}
              reviews={item.reviews}
              isKosher={item.isKosher}
              distanceKm={item.distanceKm}
              onPress={() => router.push(`/restaurant/${item._id}`)}
            />
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No restaurants found matching your filters.</Text>
          </View>
        )}
      />
    </View>
  );
}