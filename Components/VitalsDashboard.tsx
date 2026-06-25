import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from './MaterialSymbolsIcon';

export const VitalsDashboard: React.FC = () => {
  const [heartRate, setHeartRate] = useState(72);
  const [spo2, setSpo2] = useState(98);
  const [temp, setTemp] = useState(98.6);
  const [history, setHistory] = useState([68, 70, 75, 72, 73, 71, 74, 76, 75, 72, 71, 72, 73, 75, 74, 72, 71, 73]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newHR = Math.floor(70 + Math.random() * 8); // 70-78
      setHeartRate(newHR);
      setHistory(prev => {
        const newHistory = [...prev.slice(1), newHR];
        return newHistory;
      });

      if (Math.random() > 0.8) {
        setSpo2(Math.floor(97 + Math.random() * 3)); // 97-99
      }
      if (Math.random() > 0.9) {
        setTemp(+(98.4 + Math.random() * 0.4).toFixed(1)); // 98.4-98.8
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Generate path for SVG based on live history
  const screenWidth = Dimensions.get('window').width - 64; // Adjust for paddings
  const yMax = 100;
  const yMin = 60;
  const pathD = history.map((val, i) => {
    const x = (i / (history.length - 1)) * screenWidth;
    const y = 80 - ((val - yMin) / (yMax - yMin)) * 70;
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Vitals Monitoring</Text>
          <Text style={styles.subtitle}>Live simulation of your crucial health metrics.</Text>
        </View>
        <View style={styles.liveBadge}>
          <View style={styles.pulseDot} />
          <Text style={styles.liveText}>Live Data</Text>
        </View>
      </View>

      {/* Heart Rate Trends - Live */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardLabel}>Live Heart Rate</Text>
            <View style={styles.metricRow}>
              <Text style={styles.valueLarge}>{heartRate} </Text>
              <Text style={styles.unitText}>BPM</Text>
              <Text style={[styles.statusText, { color: heartRate > 75 ? '#FF9500' : '#34C759' }]}>
                {heartRate > 75 ? 'Slightly Elevated' : 'Resting Avg'}
              </Text>
            </View>
          </View>
          <View style={styles.iconBg}>
            <MaterialSymbolsIcon name="favorite" size={24} color="#f43f5e" fill={true} />
          </View>
        </View>

        {/* Live SVG Graph */}
        <View style={styles.graphContainer}>
          <Svg height="80" width={screenWidth}>
            <Path
              d={pathD}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>
        <View style={styles.timelineRow}>
          <Text style={styles.timelineText}>-60s</Text>
          <Text style={styles.timelineText}>-30s</Text>
          <Text style={styles.timelineText}>Now</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {/* Blood Oxygen */}
        <View style={[styles.gridCard, { marginRight: SPACING.stackMd }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.gridLabel}>Blood Oxygen</Text>
            <View style={[styles.miniIconBg, { backgroundColor: '#e0f2fe' }]}>
              <MaterialSymbolsIcon name="water_drop" size={16} color="#0058bd" />
            </View>
          </View>
          <View style={styles.miniMetric}>
            <Text style={styles.gridValue}>{spo2}</Text>
            <Text style={styles.gridUnit}>%</Text>
          </View>
          <Text style={styles.gridStatus}>Optimal Range (95-100%)</Text>
        </View>

        {/* Body Temperature */}
        <View style={styles.gridCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.gridLabel}>Body Temp</Text>
            <View style={[styles.miniIconBg, { backgroundColor: '#fef3c7' }]}>
              <MaterialSymbolsIcon name="favorite" size={16} color="#f59e0b" />
            </View>
          </View>
          <View style={styles.miniMetric}>
            <Text style={styles.gridValue}>{temp}</Text>
            <Text style={styles.gridUnit}>°F</Text>
          </View>
          <Text style={styles.gridStatus}>Normal (97.8-99.1°F)</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.stackLg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: SPACING.stackMd,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize.headlineSm,
    fontWeight: '900',
    color: COLORS.onBackground,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.labelSm,
    color: COLORS.secondary,
    marginTop: 2,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f9ed',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34C759',
    marginRight: 6,
  },
  liveText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#34C759',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: SPACING.stackMd,
    marginBottom: SPACING.stackMd,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.stackSm,
  },
  cardLabel: {
    fontSize: TYPOGRAPHY.fontSize.labelSm,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
  },
  valueLarge: {
    fontSize: TYPOGRAPHY.fontSize.displayLgMobile,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  unitText: {
    fontSize: TYPOGRAPHY.fontSize.labelSm,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginRight: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  iconBg: {
    backgroundColor: '#ffeef0',
    padding: 10,
    borderRadius: BORDER_RADIUS.xl,
  },
  graphContainer: {
    height: 80,
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    borderStyle: 'dashed',
    marginVertical: SPACING.stackSm,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timelineText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#cbd5e1',
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: SPACING.stackMd,
  },
  gridLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  miniIconBg: {
    padding: 6,
    borderRadius: BORDER_RADIUS.lg,
  },
  miniMetric: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: SPACING.stackSm,
  },
  gridValue: {
    fontSize: TYPOGRAPHY.fontSize.headlineSm,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  gridUnit: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  gridStatus: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#34C759',
  },
});

export default VitalsDashboard;
