import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS } from './Theme';

export const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.background,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.h5,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    paddingHorizontal: SPACING.lg,
  },
  emojiSubtitle: {
    fontSize: 22,
    paddingHorizontal: SPACING.lg,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    paddingBottom: 5,
  },
  pill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  pillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: FONTS.small,
    color: COLORS.text,
    fontWeight: FONTS.semiBold,
  },
  pillTextActive: {
    color: '#fff',
  }
});