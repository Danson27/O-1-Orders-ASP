import { useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { styles } from '../styles/admin.styles';
import { COLORS } from '../styles/Theme';

export default function AdminDashboard() {
  const router = useRouter();

  // Local state initialized with your core system catalog
  const [restaurants, setRestaurants] = useState([
    { id: 1, name: "O(1) Burgers", address: "123 Main St", isKosher: true },
    { id: 2, name: "Deadlock Pizza", address: "456 Tech Ave", isKosher: false },
    { id: 3, name: "Mutex Shawarma", address: "789 Algorithm Blvd", isKosher: true },
    { id: 4, name: "Cache Sushi", address: "101 Memory Lane", isKosher: false } 
  ]);

  // Form states for adding a new restaurant
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newIsKosher, setNewIsKosher] = useState(false);

  const handleAddRestaurant = () => {
    if (!newName || !newAddress) return;

    const newSystemRestaurant = {
      id: restaurants.length + 1,
      name: newName,
      address: newAddress,
      isKosher: newIsKosher
    };

    setRestaurants([...restaurants, newSystemRestaurant]);
    
    // Reset Form fields
    setNewName('');
    setNewAddress('');
    setNewIsKosher(false);
    console.log("System log: New restaurant injected into local memory state.");
  };

  const handleDeleteRestaurant = (id) => {
    setRestaurants(restaurants.filter(r => r.id !== id));
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.mainTitle}>System Admin Panel</Text>
      </View>

      {/* Add New Restaurant Control Form */}
      <View style={styles.panelCard}>
        <Text style={styles.panelTitle}>Add New Node to Catalog</Text>
        
        <TextInput 
          style={styles.inputField}
          placeholder="Restaurant Name (e.g. Cache Sushi)"
          placeholderTextColor={COLORS.textMuted}
          value={newName}
          onChangeText={setNewName}
        />

        <TextInput 
          style={styles.inputField}
          placeholder="System Physical Address"
          placeholderTextColor={COLORS.textMuted}
          value={newAddress}
          onChangeText={setNewAddress}
        />

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Verified Kosher (Certificate Verification)</Text>
          <Switch 
            value={newIsKosher}
            onValueChange={setNewIsKosher}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
          />
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleAddRestaurant}>
          <Text style={styles.submitBtnText}>Commit to Catalog</Text>
        </TouchableOpacity>
      </View>

      {/* Live System Catalog List */}
      <Text style={styles.sectionHeading}>Live Nodes ({restaurants.length})</Text>
      
      <FlatList 
        data={restaurants}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.dataRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemNameText}>{item.name}</Text>
              <Text style={styles.itemAddressText}>{item.address}</Text>
              {item.isKosher && <Text style={styles.kosherBadgeText}>✡️ Kosher Certified</Text>}
            </View>
            <TouchableOpacity 
              style={styles.deleteBtn}
              onPress={() => handleDeleteRestaurant(item.id)}
            >
              <Text style={styles.deleteBtnText}>Drop</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}