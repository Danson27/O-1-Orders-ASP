import { StyleSheet } from 'react-native';
import { COLORS } from './Theme';

export const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    height: 60,
    paddingBottom: 5,
  },
  header: {
    backgroundColor: COLORS.card,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3, // For Android shadow
  },
  headerTitle: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 24,
  }
});