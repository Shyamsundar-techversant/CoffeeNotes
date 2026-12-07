import { StyleSheet } from 'react-native';
import { theme } from '../../../theme/theme';

export default StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  icon: {
    height: theme.fontSize.md,
    marginRight: theme.spacing.sm,
    width: theme.fontSize.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    fontWeight: '700',
  },
});
