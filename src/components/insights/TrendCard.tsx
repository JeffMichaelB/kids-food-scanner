import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';
import type { TrendInsight } from '../../types/products';

interface TrendCardProps {
  trend: TrendInsight;
}

export function TrendCard({ trend }: TrendCardProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  
  const getTrendIcon = (direction: 'up' | 'down' | 'stable'): string => {
    switch (direction) {
      case 'up': return '📈';
      case 'down': return '📉';
      case 'stable': return '➡️';
    }
  };

  const getTrendColor = (direction: 'up' | 'down' | 'stable'): string => {
    switch (direction) {
      case 'up': return '#4CAF50'; // Green for positive trends
      case 'down': return '#F44336'; // Red for negative trends  
      case 'stable': return '#FF9800'; // Orange for stable
    }
  };

  const trendIcon = getTrendIcon(trend.trend_direction);
  const trendColor = getTrendColor(trend.trend_direction);

  return (
    <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
      <ThemedView style={styles.header}>
        <ThemedText style={styles.icon} fontSize={theme.fontSize24}>
          {trendIcon}
        </ThemedText>
        
        <ThemedView style={styles.headerText}>
          <ThemedText style={styles.title} fontSize={theme.fontSize16} fontWeight="semiBold">
            {trend.title}
          </ThemedText>
          
          <ThemedText style={styles.period} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
            {trend.period}
          </ThemedText>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.content}>
        <ThemedText style={[styles.value, { color: trendColor }]} fontSize={theme.fontSize20} fontWeight="bold">
          {trend.value}
        </ThemedText>
        
        <ThemedText style={styles.description} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
          {trend.description}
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
    alignItems: 'center',
    marginBottom: theme.space12,
  },
  icon: {
    marginRight: theme.space12,
  },
  headerText: {
    flex: 1,
  },
  title: {},
  period: {},
  content: {
    alignItems: 'center',
  },
  value: {
    marginBottom: theme.space8,
  },
  description: {
    textAlign: 'center',
    lineHeight: 18,
  },
});
