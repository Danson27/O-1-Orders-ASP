import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS } from './Theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.sm,
    color: COLORS.textMuted,
    fontSize: FONTS.medium,
  },
  locationMessageContainer: {
    backgroundColor: '#fff3cd',
    padding: SPACING.md,
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.lg,
    borderRadius: 8,
  },
  locationMessageText: {
    color: '#856404',
    fontSize: FONTS.small,
  },
  cardWrapper: {
    paddingHorizontal: SPACING.lg,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONTS.medium,
  }
});