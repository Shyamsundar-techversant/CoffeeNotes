import { StyleSheet } from 'react-native';

export const colors = {
  background: '#211817',
  cream: '#F8EBDD',
  muted: '#C8ADA0',
  caramel: '#C47A55',
  card: '#332422',
  border: '#684B42',
};

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 28,
  },
  eyebrow: {
    color: colors.caramel,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 18,
  },
  title: {
    color: colors.cream,
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 54,
    marginBottom: 16,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 17,
    lineHeight: 25,
    marginBottom: 36,
  },
  button: {
    backgroundColor: colors.caramel,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 14,
  },
  outlineButton: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonText: {
    color: colors.background,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  outlineButtonText: {
    color: colors.cream,
  },
  pressed: {
    opacity: 0.7,
  },
  footer: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 24,
    textAlign: 'center',
  },
});
