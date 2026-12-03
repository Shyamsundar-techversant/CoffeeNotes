import React from 'react';
import { Text, View } from 'react-native';
import styles from './style';

type HeaderTitleProps = {
  emoji: string;
  title: string;
};

export default function HeaderTitle({ emoji, title }: HeaderTitleProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}
