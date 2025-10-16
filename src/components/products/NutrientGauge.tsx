import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';

interface NutrientGaugeProps {
  nutrient: string;
  value: number;
  limit: number;
  unit: string;
  type: 'limit' | 'goal'; // limit = bad when high, goal = good when high
}

export function NutrientGauge({ nutrient, value, limit, unit, type }: NutrientGaugeProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  
  const percentage = Math.min((value / limit) * 100, 100);
  const isHigh = percentage > 75;
  const isMedium = percentage > 50;
  
  // Color logic based on type
  let gaugeColor: string;
  let statusText: string;
  
  if (type === 'limit') {
    // For limits (sugar, sodium, etc.) - red when high
    if (isHigh) {
      gaugeColor = '#F44336'; // Red
      statusText = 'High';
    } else if (isMedium) {
      gaugeColor = '#FF9800'; // Orange
      statusText = 'Moderate';
    } else {
      gaugeColor = '#4CAF50'; // Green
      statusText = 'Low';
    }
  } else {
    // For goals (protein, fiber, etc.) - green when high
    if (isHigh) {
      gaugeColor = '#4CAF50'; // Green
      statusText = 'Excellent';
    } else if (isMedium) {
      gaugeColor = '#FF9800'; // Orange
      statusText = 'Good';
    } else {
      gaugeColor = '#F44336'; // Red
      statusText = 'Low';
    }
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
      <ThemedView style={styles.header}>
        <ThemedText style={styles.nutrientName} fontSize={theme.fontSize14} fontWeight="medium">
          {nutrient}
        </ThemedText>
        <ThemedText style={styles.value} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
          {value.toFixed(1)}{unit}
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.gaugeContainer}>
        <View style={[styles.gaugeTrack, { backgroundColor: useThemeColor(theme.color.border) }]}>
          <View 
            style={[
              styles.gaugeFill,
              { 
                width: `${percentage}%`,
                backgroundColor: gaugeColor,
              }
            ]} 
          />
        </View>
        
        <ThemedView style={styles.gaugeLabels}>
          <ThemedText style={styles.statusText} fontSize={theme.fontSize12} color={{ light: gaugeColor, dark: gaugeColor }}>
            {statusText}
          </ThemedText>
          <ThemedText style={styles.percentageText} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
            {percentage.toFixed(0)}% of {type === 'limit' ? 'daily limit' : 'daily goal'}
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space12,
    marginBottom: theme.space8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.space8,
  },
  nutrientName: {},
  value: {},
  gaugeContainer: {
    gap: theme.space8,
  },
  gaugeTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  gaugeFill: {
    height: '100%',
    borderRadius: 3,
  },
  gaugeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    fontWeight: '600',
  },
  percentageText: {},
});
