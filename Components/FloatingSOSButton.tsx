import React, { useEffect, useRef } from 'react';
import { StyleSheet, TouchableOpacity, View, Animated, Alert, Linking } from 'react-native';
import { MaterialSymbolsIcon } from './MaterialSymbolsIcon';
import { COLORS } from '../Theme';

export const FloatingSOSButton: React.FC = () => {
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // Pulse animation loop
    const animate = () => {
      scaleAnim.setValue(0.8);
      opacityAnim.setValue(0.6);

      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 2.2,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]).start(() => animate());
    };

    animate();
  }, [scaleAnim, opacityAnim]);

  const handlePress = () => {
    Alert.alert(
      '🚨 EMERGENCY SOS',
      'Would you like to dial India\'s National Emergency Helpline (112) immediately and notify nearby emergency clinics?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'CALL 112', 
          style: 'destructive',
          onPress: () => {
            Linking.openURL('tel:112').catch(() => {
              Alert.alert('Error', 'Unable to initiate call. Please dial 112 manually.');
            });
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Pulse Rings */}
      <Animated.View 
        style={[
          styles.pulseRing, 
          { 
            transform: [{ scale: scaleAnim }], 
            opacity: opacityAnim 
          }
        ]} 
      />
      {/* SOS Button */}
      <TouchableOpacity 
        onPress={handlePress} 
        style={styles.sosButton}
        activeOpacity={0.8}
      >
        <MaterialSymbolsIcon name="emergency" size={32} color="#ffffff" fill={true} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 110,
    right: 20,
    width: 64,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  pulseRing: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    borderColor: '#ff5b5b',
    backgroundColor: 'rgba(255, 91, 91, 0.2)',
  },
  sosButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
});

export default FloatingSOSButton;
