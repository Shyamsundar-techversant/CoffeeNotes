import { StyleSheet } from 'react-native';
import { theme } from '../../../theme/theme';

export default StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  emoji: {
    fontSize: theme.fontSize.md,
    marginRight: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    fontWeight: '700',
  },
});
