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
  list: {
    padding: 20,
    paddingBottom: 36,
  },
  title: {
    color: colors.cream,
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    marginBottom: 24,
  },
  row: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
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
    color: colors.cream,
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 8,
  },
  rowHint: {
    color: colors.muted,
    fontSize: 13,
  },
  price: {
    color: colors.caramel,
    fontSize: 17,
    fontWeight: '800',
  },
});
