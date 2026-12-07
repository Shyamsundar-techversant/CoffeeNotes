import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  container: {
    padding: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.xl,
    fontWeight: '800',
    marginBottom: theme.spacing.md,
  },
  heading: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: '800',
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.lg,
  },
  text: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.md,
    lineHeight: 24,
    marginBottom: theme.spacing.sm,
  },
});
