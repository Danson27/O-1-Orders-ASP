import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS } from './Theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: SPACING.xl,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  avatarText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: FONTS.bold,
  },
  userName: {
    fontSize: FONTS.h2,
    fontWeight: FONTS.bold,
    color: COLORS.text,
  },
  userEmail: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  badge: {
    marginTop: SPACING.md,
    backgroundColor: '#e6f0ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    color: COLORS.primary,
    fontSize: FONTS.small,
    fontWeight: FONTS.bold,
  },
  section: {
    marginTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.h3,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuItemText: {
    fontSize: FONTS.medium,
    color: COLORS.text,
  },
  adminMenuItem: {
    borderLeftWidth: 4, 
    borderLeftColor: COLORS.primary,
  },
  adminMenuItemText: {
    fontWeight: 'bold',
  },
  chevron: {
    fontSize: 24,
    color: COLORS.textMuted,
    marginTop: -4,
  },
  logoutButton: {
    marginTop: SPACING.xl,
    marginBottom: 40,
    padding: SPACING.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ff4d4d',
    alignItems: 'center',
  },
  logoutText: {
    color: '#ff4d4d',
    fontSize: FONTS.medium,
    fontWeight: FONTS.bold,
  }
});