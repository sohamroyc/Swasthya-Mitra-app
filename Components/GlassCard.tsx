import React from 'react';
import { StyleSheet, View, ViewStyle, Platform, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import { COLORS, BORDER_RADIUS, SPACING } from '../Theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, style, intensity = 60 }) => {
  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={intensity} style={[styles.card, style]}>
        {children}
      </BlurView>
    );
  }

  // On Android or Web, render a transparent View with a drop-shadow and border to emulate glassmorphism
  return (
    <View style={[styles.card, styles.androidFallback, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    padding: SPACING.stackMd,
    overflow: 'hidden',
    shadowColor: '#2d7ff9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
    elevation: 4,
  },
  androidFallback: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
});

export default GlassCard;
