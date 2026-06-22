import { View, Text } from 'react-native';
import { styles } from '../styles/index.styles';

export default function Home() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Welcome to Wolt Mobile!</Text>
    </View>
  );
}