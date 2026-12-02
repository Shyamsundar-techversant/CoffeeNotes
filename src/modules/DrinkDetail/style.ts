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
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
  },
  name: {
    color: colors.cream,
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 8,
  },
  price: {
    color: colors.caramel,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 22,
  },
  label: {
    color: colors.caramel,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  description: {
    color: colors.muted,
    fontSize: 17,
    lineHeight: 26,
  },
  unavailable: {
    color: colors.cream,
    fontSize: 22,
    fontWeight: '700',
    paddingTop: 32,
  },
});
