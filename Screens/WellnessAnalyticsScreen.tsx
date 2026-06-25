import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  Share,
  Alert
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';
import GlassCard from '../Components/GlassCard';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const WellnessAnalyticsScreen = ({ navigation }: any) => {
  const [filter, setFilter] = useState<'7' | '30' | '180'>('7');

  const handleShareReport = async () => {
    try {
      const result = await Share.share({
        message: 'Check out my health report on Swasthya Mitra! BP: 118/79 mmHg, BMI: 22.5, Glucose: 94 mg/dL.',
      });
      if (result.action === Share.sharedAction) {
        Alert.alert('Shared', 'Medical report link shared successfully.');
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to share medical report.');
    }
  };

  const handleGeneratePDF = () => {
    Alert.alert('PDF Report Generated', 'A detailed health summary PDF has been compiled and saved to your device.');
  };

  // Mock path for BP Trend Line
  const graphWidth = SCREEN_WIDTH - 64;
  const bpPath = `M0,80 L${graphWidth * 0.15},30 L${graphWidth * 0.3},45 L${graphWidth * 0.45},95 L${graphWidth * 0.6},35 L${graphWidth * 0.75},100 L${graphWidth * 0.9},60 L${graphWidth},40`;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialSymbolsIcon name="arrow_back" size={24} color={COLORS.onBackground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wellness Analytics</Text>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShareReport}>
          <MaterialSymbolsIcon name="share" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollableNavBar navigation={navigation} activeRoute="WellnessAnalytics" />

      <ScrollView style={styles.scrollMain} contentContainerStyle={styles.scrollContent}>
        
        {/* Title */}
        <Text style={styles.mainHeading}>EHR Reports & Trends</Text>
        <Text style={styles.subHeading}>
          AI-driven diagnostics timelines and physiological metrics insights.
        </Text>

        {/* Action Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtnOutline} onPress={handleShareReport}>
            <MaterialSymbolsIcon name="share" size={16} color={COLORS.primary} />
            <Text style={styles.actionBtnTextOutline}>Share with Doctor</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtnSolid} onPress={handleGeneratePDF}>
            <MaterialSymbolsIcon name="picture_as_pdf" size={16} color="#ffffff" />
            <Text style={styles.actionBtnTextSolid}>Generate PDF</Text>
          </TouchableOpacity>
        </View>

        {/* Filters Bar */}
        <View style={styles.filterBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            <TouchableOpacity 
              style={[styles.filterChip, filter === '7' && styles.filterChipActive]} 
              onPress={() => setFilter('7')}
            >
              <Text style={[styles.filterText, filter === '7' && styles.filterTextActive]}>Last 7 Days</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.filterChip, filter === '30' && styles.filterChipActive]} 
              onPress={() => setFilter('30')}
            >
              <Text style={[styles.filterText, filter === '30' && styles.filterTextActive]}>Last 30 Days</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.filterChip, filter === '180' && styles.filterChipActive]} 
              onPress={() => setFilter('180')}
            >
              <Text style={[styles.filterText, filter === '180' && styles.filterTextActive]}>Last 6 Months</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Bento Metrics Display */}
        <View style={styles.metricsGrid}>
          {/* BP */}
          <GlassCard style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>Avg Blood Pressure</Text>
              <MaterialSymbolsIcon name="blood_pressure" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.metricValue}>118/79 <Text style={styles.metricUnit}>mmHg</Text></Text>
            <View style={styles.changeRow}>
              <MaterialSymbolsIcon name="arrow_downward" size={12} color="#10b981" />
              <Text style={[styles.changeText, styles.colorGreen]}>-2% from last month</Text>
            </View>
          </GlassCard>

          {/* BMI */}
          <GlassCard style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>BMI Index</Text>
              <MaterialSymbolsIcon name="scale" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.metricValue}>22.5 <Text style={styles.metricUnit}>Healthy</Text></Text>
            <View style={styles.changeRow}>
              <MaterialSymbolsIcon name="remove" size={12} color={COLORS.secondary} />
              <Text style={styles.changeText}>Stable Range</Text>
            </View>
          </GlassCard>

          {/* Glucose */}
          <GlassCard style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>Avg Glucose</Text>
              <MaterialSymbolsIcon name="glucose" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.metricValue}>94 <Text style={styles.metricUnit}>mg/dL</Text></Text>
            <View style={styles.changeRow}>
              <MaterialSymbolsIcon name="arrow_upward" size={12} color="#ba1a1a" />
              <Text style={[styles.changeText, styles.colorRed]}>+4% from last month</Text>
            </View>
          </GlassCard>
        </View>

        {/* BP Trend Line Chart */}
        <GlassCard style={styles.chartCard}>
          <Text style={styles.chartTitle}>Blood Pressure Trend</Text>
          <Text style={styles.chartSubtitle}>Systolic BP fluctuations over time</Text>
          
          <View style={styles.chartWrapper}>
            <Svg height="120" width={graphWidth}>
              <Path 
                d={bpPath}
                fill="none"
                stroke={COLORS.primary}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </Svg>
          </View>
          <View style={styles.chartTimeline}>
            <Text style={styles.timelineLabel}>Mon</Text>
            <Text style={styles.timelineLabel}>Wed</Text>
            <Text style={styles.timelineLabel}>Fri</Text>
            <Text style={styles.timelineLabel}>Sun</Text>
          </View>
        </GlassCard>

        {/* Glucose Distribution Bar Chart */}
        <GlassCard style={styles.chartCard}>
          <Text style={styles.chartTitle}>Glucose Distribution</Text>
          <Text style={styles.chartSubtitle}>Monthly fasting sugar average levels</Text>

          <View style={styles.barChartWrapper}>
            {/* Jan */}
            <View style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: 75, backgroundColor: COLORS.primary }]} />
              </View>
              <Text style={styles.barLabel}>Jan</Text>
            </View>
            {/* Feb */}
            <View style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: 90, backgroundColor: COLORS.primary }]} />
              </View>
              <Text style={styles.barLabel}>Feb</Text>
            </View>
            {/* Mar */}
            <View style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: 50, backgroundColor: COLORS.primary }]} />
              </View>
              <Text style={styles.barLabel}>Mar</Text>
            </View>
            {/* Apr */}
            <View style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: 85, backgroundColor: COLORS.primary }]} />
              </View>
              <Text style={styles.barLabel}>Apr</Text>
            </View>
            {/* May */}
            <View style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: 60, backgroundColor: COLORS.primary }]} />
              </View>
              <Text style={styles.barLabel}>May</Text>
            </View>
          </View>
        </GlassCard>

        {/* AI Wellness Insights */}
        <View style={styles.insightBox}>
          <View style={styles.insightHeader}>
            <View style={styles.insightIconBg}>
              <MaterialSymbolsIcon name="psychology" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.insightHeading}>AI Wellness Insights</Text>
          </View>

          <View style={styles.insightCard}>
            <View style={{ marginTop: 2 }}>
              <MaterialSymbolsIcon name="check_circle" size={16} color="#10b981" />
            </View>
            <View style={styles.insightTextCol}>
              <Text style={styles.insightTitleText}>Healthy Trend Detected</Text>
              <Text style={styles.insightDescText}>Your resting heart rate has stabilized at 68 bpm, showing a positive response to your physical walking exercises.</Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <View style={{ marginTop: 2 }}>
              <MaterialSymbolsIcon name="warning" size={16} color="#f59e0b" fill={true} />
            </View>
            <View style={styles.insightTextCol}>
              <Text style={styles.insightTitleText}>Minor Glucose Fluctuation</Text>
              <Text style={styles.insightDescText}>Recent blood glucose increases noted post 8 PM. Consider tracking late night snacks or sugar intake.</Text>
            </View>
          </View>
        </View>

        {/* Top Risk Factors */}
        <GlassCard style={styles.riskCard}>
          <Text style={styles.riskCardTitle}>Top Health Indicators</Text>
          
          <View style={styles.progressBlock}>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>Sleep Quality</Text>
              <Text style={styles.progressPct}>85%</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: '85%', backgroundColor: COLORS.primary }]} />
            </View>
          </View>

          <View style={styles.progressBlock}>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>Physical Activity</Text>
              <Text style={styles.progressPct}>62%</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: '62%', backgroundColor: COLORS.primary }]} />
            </View>
          </View>

          <View style={styles.progressBlock}>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>Stress Levels</Text>
              <Text style={styles.progressPct}>40%</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: '40%', backgroundColor: '#ff9500' }]} />
            </View>
          </View>
        </GlassCard>

        {/* Disclaimer */}
        <Text style={styles.disclaimerText}>
          *Wearables statistics sync every 4 hours automatically with Google Fit / Apple Health registers.
        </Text>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  shareBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollMain: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  mainHeading: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.onBackground,
    letterSpacing: -0.5,
  },
  subHeading: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    height: 40,
    gap: 6,
  },
  actionBtnTextOutline: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  actionBtnSolid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    height: 40,
    gap: 6,
  },
  actionBtnTextSolid: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  filterBar: {
    marginVertical: 4,
  },
  filterScroll: {
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  filterTextActive: {
    color: '#ffffff',
  },
  metricsGrid: {
    gap: 12,
  },
  metricCard: {
    padding: 16,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  metricLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  metricUnit: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  changeText: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  colorGreen: {
    color: '#10b981',
  },
  colorRed: {
    color: '#ba1a1a',
  },
  chartCard: {
    padding: 16,
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  chartSubtitle: {
    fontSize: 10,
    color: COLORS.secondary,
    marginBottom: 12,
    fontWeight: 'bold',
  },
  chartWrapper: {
    height: 120,
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    borderStyle: 'dashed',
    marginBottom: 6,
  },
  chartTimeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  timelineLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#cbd5e1',
  },
  barChartWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingHorizontal: 12,
  },
  barCol: {
    alignItems: 'center',
    width: 32,
  },
  barTrack: {
    height: 90,
    width: 14,
    backgroundColor: '#f1f5f9',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 6,
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  barLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  insightBox: {
    backgroundColor: 'rgba(12, 112, 234, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(12, 112, 234, 0.15)',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
    gap: 12,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  insightIconBg: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightHeading: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  insightCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: BORDER_RADIUS.xl,
    padding: 12,
    alignItems: 'flex-start',
  },
  insightTextCol: {
    flex: 1,
  },
  insightTitleText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  insightDescText: {
    fontSize: 10,
    color: COLORS.secondary,
    lineHeight: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  riskCard: {
    padding: 16,
    gap: 12,
  },
  riskCardTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 4,
  },
  progressBlock: {
    marginBottom: 6,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  progressPct: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  track: {
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
  },
  disclaimerText: {
    fontSize: 10,
    color: COLORS.secondary,
    textAlign: 'center',
    paddingHorizontal: 20,
    marginTop: 4,
    lineHeight: 14,
    fontWeight: '500',
  },
});

export default WellnessAnalyticsScreen;
