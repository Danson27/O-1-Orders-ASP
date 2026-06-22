import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS } from './Theme';

export const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background, 
    paddingTop: 60, 
    paddingHorizontal: SPACING.lg 
  },
  loadingContainer: {
    justifyContent: 'center', 
    alignItems: 'center'
  },
  backButton: { 
    marginBottom: SPACING.md 
  },
  backText: { 
    color: COLORS.primary, 
    fontSize: FONTS.medium, 
    fontWeight: FONTS.bold 
  },
  header: { 
    marginBottom: SPACING.xl, 
    paddingBottom: SPACING.md, 
    borderBottomWidth: 1, 
    borderBottomColor: COLORS.border 
  },
  title: { 
    fontSize: FONTS.h2, 
    fontWeight: FONTS.bold, 
    color: COLORS.text 
  },
  subtitle: { 
    fontSize: FONTS.small, 
    color: COLORS.textMuted, 
    marginTop: 4 
  },
  flatListContent: {
    paddingBottom: 120
  },
  productCard: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: COLORS.surface, 
    padding: SPACING.lg, 
    borderRadius: 12, 
    marginBottom: SPACING.md, 
    borderWidth: 1, 
    borderColor: COLORS.border 
  },
  productInfo: { 
    flex: 1, 
    paddingRight: SPACING.md 
  },
  productName: { 
    fontSize: FONTS.medium, 
    fontWeight: FONTS.bold, 
    color: COLORS.text 
  },
  productDesc: { 
    fontSize: FONTS.small, 
    color: COLORS.textMuted, 
    marginTop: 4, 
    marginBottom: 8 
  },
  productPrice: { 
    fontSize: FONTS.medium, 
    fontWeight: FONTS.bold, 
    color: COLORS.primary 
  },
  addButton: { 
    backgroundColor: COLORS.primary, 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  addButtonText: { 
    color: '#fff', 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginTop: -2 
  },
  floatingCartButton: {
    position: 'absolute',
    bottom: 40,
    left: SPACING.lg,
    right: SPACING.lg,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5, 
  },
  floatingCartText: {
    color: '#fff',
    fontSize: FONTS.medium,
    fontWeight: FONTS.bold,
  }
});