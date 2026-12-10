import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: 20,
  },
  image: {
    borderRadius: 24,
    height: 340,
    marginBottom: 24,
    width: '100%',
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
  },
  name: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 8,
  },
  price: {
    color: theme.colors.primary,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 22,
  },
  label: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  description: {
    color: theme.colors.textMuted,
    fontSize: 17,
    lineHeight: 26,
  },
  unavailable: {
    color: theme.colors.text,
    fontSize: 22,
    fontWeight: '700',
    paddingTop: 32,
  },
});
