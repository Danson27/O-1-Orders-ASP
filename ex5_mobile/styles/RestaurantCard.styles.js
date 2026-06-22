import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS } from './Theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2, // For Android
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardBody: {
    padding: SPACING.lg,
  },
  title: {
    fontSize: FONTS.h4,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
    opacity: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  ratingBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginRight: SPACING.sm,
  },
  ratingText: {
    color: '#fff',
    fontWeight: FONTS.bold,
    fontSize: FONTS.small,
  },
  reviewsText: {
    color: COLORS.textMuted,
    fontSize: FONTS.small,
  },
  kosherBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  kosherText: {
    color: '#fff',
    fontWeight: FONTS.bold,
    fontSize: FONTS.small,
  }
});