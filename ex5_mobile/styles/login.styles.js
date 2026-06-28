import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONTS } from './Theme';

export const styles = StyleSheet.create({
    helperTextStyle: { 
    fontSize: 12, 
    color: COLORS.textMuted, 
    marginTop: 4, 
    marginBottom: 8 
  },
  errorTextStyle: { 
    fontSize: 12, 
    color: 'red',
    marginTop: 4, 
    marginBottom: 8 
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoText: {
    fontSize: 36,
    fontWeight: FONTS.bold,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: FONTS.small,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    borderRadius: 12,
    fontSize: FONTS.medium,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: SPACING.sm,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: FONTS.h3,
    fontWeight: FONTS.bold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  footerText: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  registerText: {
    fontSize: FONTS.medium,
    fontWeight: FONTS.bold,
    color: COLORS.primary,
  }
});