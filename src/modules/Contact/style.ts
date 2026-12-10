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
    marginBottom: theme.spacing.lg,
  },
  label: {
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    fontWeight: '800',
    marginBottom: theme.spacing.xs,
    marginTop: theme.spacing.md,
  },
  text: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.md,
    lineHeight: 24,
  },
});
