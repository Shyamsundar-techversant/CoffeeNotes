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
    borderRadius: theme.radius.lg,
    height: 280,
    marginBottom: 20,
    width: '100%',
  },
  imagePlaceholder: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    height: 280,
    justifyContent: 'center',
    marginBottom: 20,
    width: '100%',
  },
  imagePlaceholderText: {
    color: theme.colors.textMuted,
    fontSize: 16,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: 20,
  },
  name: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 8,
  },
  cuisine: {
    color: theme.colors.primary,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 20,
  },
  facts: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    marginBottom: 22,
    paddingBottom: 16,
  },
  fact: {
    color: theme.colors.textMuted,
    fontSize: 15,
    marginBottom: 7,
  },
  label: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 10,
    marginTop: 10,
    textTransform: 'uppercase',
  },
  listItem: {
    color: theme.colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
  },
  errorText: {
    color: theme.colors.text,
    fontSize: 18,
    padding: 20,
  },
  loading: {
    color: theme.colors.primary,
    paddingTop: 24,
  },
});
