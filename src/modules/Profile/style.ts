import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  initialsCircle: {
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 56,
    height: 112,
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
    width: 112,
  },
  initials: {
    color: theme.colors.onPrimary,
    fontSize: 34,
    fontWeight: '800',
  },
  name: {
    color: theme.colors.text,
    fontSize: theme.fontSize.xl,
    fontWeight: '800',
    marginBottom: theme.spacing.xs,
  },
  email: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.md,
    marginBottom: theme.spacing.xl,
  },
  detail: {
    alignSelf: 'stretch',
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    marginBottom: theme.spacing.sm,
  },
  logoutButton: {
    alignSelf: 'stretch',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  logoutButtonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.fontSize.md,
    fontWeight: '800',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
