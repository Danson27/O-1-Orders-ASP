import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { styles } from '../styles/FilterBar.styles';

export default function FilterBar({ filterKosher, setFilterKosher, sortBy, setSortBy }) {
  return (
    <View style={styles.container}>
      {/* Split the emojis into their own line so React Native calculates the height perfectly */}
      <Text style={styles.title}>Where Your Hunger Meets Its End!</Text>
      <Text style={styles.emojiSubtitle}>🍔 🍕 🥗</Text>
      
      {/* Horizontal scrolling row of filter pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <TouchableOpacity 
          style={[styles.pill, filterKosher && styles.pillActive]} 
          onPress={() => setFilterKosher(!filterKosher)}
        >
          <Text style={[styles.pillText, filterKosher && styles.pillTextActive]}>✡️ Kosher Only</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.pill, sortBy === 'distance' && styles.pillActive]} 
          onPress={() => setSortBy('distance')}
        >
          <Text style={[styles.pillText, sortBy === 'distance' && styles.pillTextActive]}>📍 Closest</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.pill, sortBy === 'ratingDesc' && styles.pillActive]} 
          onPress={() => setSortBy('ratingDesc')}
        >
          <Text style={[styles.pillText, sortBy === 'ratingDesc' && styles.pillTextActive]}>⭐ High to Low</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.pill, sortBy === 'ratingAsc' && styles.pillActive]} 
          onPress={() => setSortBy('ratingAsc')}
        >
          <Text style={[styles.pillText, sortBy === 'ratingAsc' && styles.pillTextActive]}>⭐ Low to High</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}