import React from 'react';
import { Image, Text, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import styles from './style';

type HeaderTitleProps = {
  image: ImageSourcePropType;
  iconSize?: number;
  title: string;
};

export default function HeaderTitle({ image, iconSize, title }: HeaderTitleProps) {
  return (
    <View style={styles.container}>
      <Image
        resizeMode="contain"
        source={image}
        style={[styles.icon, iconSize ? { height: iconSize, width: iconSize } : null]}
      />
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}
