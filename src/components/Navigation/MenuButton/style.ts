import { StyleSheet } from 'react-native';
import { theme } from '../../../theme/theme';

export default StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  icon: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
  },
});
