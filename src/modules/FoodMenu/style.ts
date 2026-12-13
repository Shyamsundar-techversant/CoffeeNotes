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
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    marginBottom: 20,
    padding: 16,
  },
  formTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    color: theme.colors.text,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 14,
    marginBottom: 12,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingVertical: 12,
  },
  addButtonText: {
    color: theme.colors.background,
    fontWeight: '800',
  },
  row: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 14,
    padding: 12,
  },
  rowImage: {
    borderRadius: theme.radius.sm,
    height: 92,
    width: 92,
  },
  imagePlaceholder: {
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    height: 92,
    justifyContent: 'center',
    width: 92,
  },
  imagePlaceholderText: {
    color: theme.colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
  rowContent: {
    flex: 1,
    paddingHorizontal: 14,
  },
  rowName: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  rowCuisine: {
    color: theme.colors.textMuted,
    fontSize: 14,
    marginBottom: 6,
  },
  rowRating: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  stateContainer: {
    alignItems: 'center',
    paddingTop: 20,
  },
  stateText: {
    color: theme.colors.text,
    fontSize: 17,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  retryButtonText: {
    color: theme.colors.background,
    fontWeight: '800',
  },
  loading: {
    color: theme.colors.primary,
    paddingTop: 24,
  },
  loadingFooter: {
    alignItems: 'center',
    minHeight: 52,
    paddingVertical: 16,
  },
  pressed: {
    opacity: 0.7,
  },
});
