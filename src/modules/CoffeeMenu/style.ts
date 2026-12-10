import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  list: {
    padding: 20,
    paddingBottom: 36,
  },
  title: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 15,
    marginBottom: 24,
  },
  row: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 14,
    padding: 12,
  },
  rowImage: {
    borderRadius: 14,
    height: 96,
    width: 96,
  },
  rowContent: {
    flex: 1,
    paddingHorizontal: 14,
  },
  rowName: {
    color: theme.colors.text,
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 8,
  },
  rowHint: {
    color: theme.colors.textMuted,
    fontSize: 13,
  },
  price: {
    color: theme.colors.primary,
    fontSize: 17,
    fontWeight: '800',
  },
});
