import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';
import type { CategoryPercentiles } from '../../types/products';

interface CategoryComparisonBarProps {
  metric: string;
  value: number;
  unit: string;
  percentile?: number;
  categoryName?: string;
}

export function CategoryComparisonBar({ 
  metric, 
  value, 
  unit, 
  percentile,
  categoryName = 'similar products'
}: CategoryComparisonBarProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  
  // If no percentile data, don't render
  if (percentile === undefined) return null;
  
  const getPercentileColor = (percentile: number): string => {
    if (metric.toLowerCase().includes('sugar') || 
        metric.toLowerCase().includes('sodium') || 
        metric.toLowerCase().includes('fat')) {
      // For "bad" nutrients, lower percentile is better
      if (percentile <= 25) return '#4CAF50'; // Green - better than most
      if (percentile <= 50) return '#8BC34A'; // Light green
      if (percentile <= 75) return '#FF9800'; // Orange
      return '#F44336'; // Red - worse than most
    } else {
      // For "good" nutrients (protein, fiber), higher percentile is better
      if (percentile >= 75) return '#4CAF50'; // Green - better than most
      if (percentile >= 50) return '#8BC34A'; // Light green
      if (percentile >= 25) return '#FF9800'; // Orange
      return '#F44336'; // Red - worse than most
    }
  };

  const getPercentileLabel = (percentile: number): string => {
    if (percentile <= 10) return 'Much better than most';
    if (percentile <= 25) return 'Better than most';
    if (percentile <= 50) return 'About average';
    if (percentile <= 75) return 'Worse than most';
    return 'Much worse than most';
  };

  const percentileColor = getPercentileColor(percentile);
  const percentileLabel = getPercentileLabel(percentile);

  return (
    <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
      <ThemedView style={styles.header}>
        <ThemedText style={styles.metricName} fontSize={theme.fontSize14} fontWeight="medium">
          {metric}
        </ThemedText>
        <ThemedText style={styles.value} fontSize={theme.fontSize14} fontWeight="semiBold">
          {value.toFixed(1)}{unit}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.comparisonSection}>
        <ThemedText style={styles.comparisonLabel} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
          Compared to {categoryName}:
        </ThemedText>
        
        <ThemedView style={styles.percentileContainer}>
          <View style={[styles.percentileTrack, { backgroundColor: useThemeColor(theme.color.border) }]}>
            {/* Background segments */}
            <View style={styles.segmentContainer}>
              <View style={[styles.segment, { backgroundColor: '#4CAF50', opacity: 0.3 }]} />
              <View style={[styles.segment, { backgroundColor: '#8BC34A', opacity: 0.3 }]} />
              <View style={[styles.segment, { backgroundColor: '#FF9800', opacity: 0.3 }]} />
              <View style={[styles.segment, { backgroundColor: '#F44336', opacity: 0.3 }]} />
            </View>
            
            {/* Position indicator */}
            <View 
              style={[
                styles.percentileIndicator,
                { 
                  left: `${percentile}%`,
                  backgroundColor: percentileColor,
                }
              ]} 
            />
          </View>
          
          <ThemedView style={styles.percentileLabels}>
            <ThemedText style={styles.percentileText} fontSize={theme.fontSize10} color={theme.color.textSecondary}>
              Best
            </ThemedText>
            <ThemedText style={styles.percentileText} fontSize={theme.fontSize10} color={theme.color.textSecondary}>
              Worst
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedText style={[styles.percentileLabel, { color: percentileColor }]} fontSize={theme.fontSize12} fontWeight="medium">
          {percentileLabel} ({percentile.toFixed(0)}th percentile)
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.space12,
  },
  metricName: {},
  value: {},
  comparisonSection: {
    gap: theme.space8,
  },
  comparisonLabel: {},
  percentileContainer: {
    gap: theme.space4,
  },
  percentileTrack: {
    height: 8,
    borderRadius: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  segmentContainer: {
    flexDirection: 'row',
    height: '100%',
  },
  segment: {
    flex: 1,
  },
  percentileIndicator: {
    position: 'absolute',
    top: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: -6,
    borderWidth: 2,
    borderColor: 'white',
  },
  percentileLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  percentileText: {},
  percentileLabel: {},
});
