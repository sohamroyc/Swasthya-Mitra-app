import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';

export const SplashScreen: React.FC = () => {
  const [loadingText, setLoadingText] = useState('Initializing secure network...');
  const progressAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // 1. Loading Text updates
    const textIntervals = [
      { delay: 400, text: 'Loading clinical models...' },
      { delay: 1000, text: 'Establishing secure cloud link...' },
      { delay: 1600, text: 'Ready!' }
    ];
    textIntervals.forEach(item => {
      setTimeout(() => setLoadingText(item.text), item.delay);
    });

    // 2. Progress Bar animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: false,
      easing: Easing.out(Easing.ease),
    }).start();

    // 3. Float Animation loop for logo
    const startFloat = () => {
      floatAnim.setValue(0);
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: -12,
            duration: 2000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          })
        ])
      ).start();
    };
    startFloat();

    // 4. Pulse glow animation loop
    const startPulse = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 1500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.6,
            duration: 1500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          })
        ])
      ).start();
    };
    startPulse();
  }, [progressAnim, floatAnim, pulseAnim]);

  // Width mapping for loading bar
  const progressBarWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <LinearGradient 
      colors={COLORS.medicalDarkRadial} 
      style={styles.container}
    >
      {/* Background glow halo */}
      <Animated.View style={[styles.halo, { opacity: pulseAnim }]} />

      <View style={styles.content}>
        {/* Animated Logo Container */}
        <Animated.View style={[styles.logoContainer, { transform: [{ translateY: floatAnim }] }]}>
          <MaterialSymbolsIcon name="health_and_safety" size={72} color="#adc6ff" fill={true} />
          
          {/* Orbiting micro-elements */}
          <View style={styles.orbitTop}>
            <MaterialSymbolsIcon name="bolt" size={14} color="#6bfcbb" fill={true} />
          </View>
          <View style={styles.orbitBottom}>
            <MaterialSymbolsIcon name="cognition" size={16} color="#adc6ff" fill={true} />
          </View>
        </Animated.View>

        {/* Brand identity */}
        <Text style={styles.brandTitle}>Swasthya Mitra</Text>
        <Text style={styles.brandSub}>AI Powered Healthcare For Every Indian</Text>

        {/* Loader bar */}
        <View style={styles.loaderBg}>
          <Animated.View style={[styles.loaderFill, { width: progressBarWidth }]} />
        </View>
        <Text style={styles.loadingMessage}>{loadingText}</Text>
      </View>

      {/* Discrete footer */}
      <View style={styles.footer}>
        <View style={styles.pingDot} />
        <Text style={styles.versionText}>v4.0.2 STABLE</Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  halo: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(0, 88, 189, 0.25)',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoContainer: {
    width: 130,
    height: 130,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  orbitTop: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 133, 90, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  orbitBottom: {
    position: 'absolute',
    bottom: -10,
    left: -5,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 88, 189, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: TYPOGRAPHY.fontSize.displayLgMobile,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  brandSub: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#adc6ff',
    textTransform: 'uppercase',
    letterSpacing: 2.5,
    textAlign: 'center',
    marginBottom: 40,
    opacity: 0.8,
  },
  loaderBg: {
    width: 180,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  loaderFill: {
    height: '100%',
    backgroundColor: COLORS.primaryContainer,
    shadowColor: COLORS.primaryContainer,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
  },
  loadingMessage: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.4)',
    fontWeight: 'bold',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primaryContainer,
  },
  versionText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: 'rgba(255, 255, 255, 0.3)',
    letterSpacing: 1.5,
  },
});

export default SplashScreen;
