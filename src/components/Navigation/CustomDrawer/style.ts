import { StyleSheet } from 'react-native';
import { theme } from '../../../theme/theme';

export default StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: theme.spacing.lg,
  },
  profile: {
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  initialsCircle: {
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
    width: 64,
  },
  initials: {
    color: theme.colors.onPrimary,
    fontSize: theme.fontSize.lg,
    fontWeight: '800',
  },
  name: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: '800',
  },
});
