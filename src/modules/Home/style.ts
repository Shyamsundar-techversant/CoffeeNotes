import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 54,
    marginBottom: theme.spacing.md,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 17,
    lineHeight: 25,
    marginBottom: 36,
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 14,
  },
  outlineButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  buttonText: {
    color: theme.colors.background,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  outlineButtonText: {
    color: theme.colors.text,
  },
  pressed: {
    opacity: 0.7,
  },
  footer: {
    color: theme.colors.textMuted,
    fontSize: 13,
    marginTop: 24,
    textAlign: 'center',
  },
});
