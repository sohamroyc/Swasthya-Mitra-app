import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Slide {
  id: number;
  title: string;
  sub: string;
  desc: string;
  icon: string;
  iconColor: string;
  iconBg: string;
  gradientColors: readonly [string, string, ...string[]];
}

export const LandingScreen = ({ navigation }: any) => {
  const [activePageIndex, setActivePageIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const slides: Slide[] = [
    {
      id: 1,
      title: 'Your Health,\nGuided by AI.',
      sub: 'clinical precision',
      desc: 'Swasthya Mitra integrates multimodal clinical AI with public health intelligence to provide precision care pathways for every citizen.',
      icon: 'health_and_safety',
      iconColor: '#0058bd',
      iconBg: '#eff6ff',
      gradientColors: ['#001a41', '#000814'] as const,
    },
    {
      id: 2,
      title: 'Multimodal\nDiagnostics.',
      sub: 'domain-specific agents',
      desc: 'Interactive chat specialists and advanced skin analyzers trained to support localized medical assessments.',
      icon: 'smart_toy',
      iconColor: '#006a47',
      iconBg: '#e6f9ed',
      gradientColors: ['#022c22', '#020617'] as const,
    },
    {
      id: 3,
      title: 'Government Schemes\n& Clinics.',
      sub: 'last mile equity',
      desc: 'Instant eligibility verification for Ayushman Bharat, state-sponsored campaigns, and active emergency clinics nearest to you.',
      icon: 'verified_user',
      iconColor: '#4f46e5',
      iconBg: '#eef2ff',
      gradientColors: ['#1e1b4b', '#030712'] as const,
    }
  ];

  const handleScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const offset = event.nativeEvent.contentOffset.x;
    const activeIndex = Math.floor((offset + slideSize / 2) / slideSize);
    setActivePageIndex(activeIndex);
  };

  const handleNext = () => {
    if (activePageIndex < slides.length - 1) {
      scrollViewRef.current?.scrollTo({
        x: (activePageIndex + 1) * SCREEN_WIDTH,
        animated: true,
      });
    } else {
      navigation.navigate('Signup');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {slides.map(slide => (
          <LinearGradient
            key={slide.id}
            colors={slide.gradientColors}
            style={styles.slideContainer}
          >
            {/* Upper Section */}
            <View style={styles.upperContent}>
              <View style={[styles.iconWrapper, { backgroundColor: slide.iconBg }]}>
                <MaterialSymbolsIcon name={slide.icon} size={36} color={slide.iconColor} fill={true} />
              </View>
              <Text style={styles.subText}>{slide.sub}</Text>
              <Text style={styles.titleText}>{slide.title}</Text>
              <Text style={styles.descText}>{slide.desc}</Text>
            </View>
          </LinearGradient>
        ))}
      </ScrollView>

      {/* Bottom control panel */}
      <View style={styles.controlPanel}>
        {/* Pagination Indicator Dots */}
        <View style={styles.paginationRow}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === activePageIndex ? styles.activeDot : styles.inactiveDot
              ]}
            />
          ))}
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>
              {activePageIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            </Text>
            <MaterialSymbolsIcon name="arrow_forward" size={18} color="#ffffff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>Already have an account? Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000814',
  },
  scrollView: {
    flex: 1,
  },
  slideContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    paddingHorizontal: 32,
    justifyContent: 'center',
  },
  upperContent: {
    alignItems: 'flex-start',
    marginTop: -80,
  },
  iconWrapper: {
    width: 68,
    height: 68,
    borderRadius: BORDER_RADIUS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.stackLg,
  },
  subText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#adc6ff',
    textTransform: 'uppercase',
    letterSpacing: 2.0,
    marginBottom: SPACING.stackSm,
  },
  titleText: {
    fontSize: 34,
    fontWeight: '900',
    color: '#ffffff',
    lineHeight: 42,
    letterSpacing: -1,
    marginBottom: SPACING.stackMd,
  },
  descText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 22,
    fontWeight: '500',
  },
  controlPanel: {
    position: 'absolute',
    bottom: 50,
    left: 32,
    right: 32,
    alignItems: 'center',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.stackLg,
  },
  paginationDot: {
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    width: 24,
    backgroundColor: COLORS.primaryContainer,
  },
  inactiveDot: {
    width: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primaryContainer,
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: 14,
    gap: 8,
    shadowColor: COLORS.primaryContainer,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: 'bold',
    fontSize: 12,
  },
});

export default LandingScreen;
