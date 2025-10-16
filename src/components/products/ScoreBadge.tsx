import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView, ThemedText } from '../Themed';
import { theme } from '../../theme';

interface ScoreBadgeProps {
  score: number;
  size?: 'small' | 'medium' | 'large';
}

export function ScoreBadge({ score, size = 'medium' }: ScoreBadgeProps) {
  const getScoreColor = (score: number): string => {
    if (score >= 80) return '#4CAF50'; // Green
    if (score >= 60) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const getScoreLabel = (score: number): string => {
    if (score >= 80) return 'Great';
    if (score >= 60) return 'Good';
    return 'Poor';
  };

  const backgroundColor = getScoreColor(score);
  const label = getScoreLabel(score);

  const sizeStyles = {
    small: {
      container: styles.smallContainer,
      score: styles.smallScore,
      label: styles.smallLabel,
    },
    medium: {
      container: styles.mediumContainer,
      score: styles.mediumScore,
      label: styles.mediumLabel,
    },
    large: {
      container: styles.largeContainer,
      score: styles.largeScore,
      label: styles.largeLabel,
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <ThemedView style={[styles.container, currentSize.container, { backgroundColor }]}>
      <ThemedText style={[styles.score, currentSize.score]}>
        {score}
      </ThemedText>
      <ThemedText style={[styles.label, currentSize.label]}>
        {label}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius12,
  },
  score: {
    color: 'white',
    fontWeight: 'bold',
  },
  label: {
    color: 'white',
    fontWeight: '600',
  },
  // Small size
  smallContainer: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space4,
    minWidth: 40,
  },
  smallScore: {
    fontSize: theme.fontSize12,
  },
  smallLabel: {
    fontSize: theme.fontSize10,
  },
  // Medium size
  mediumContainer: {
    paddingHorizontal: theme.space12,
    paddingVertical: theme.space8,
    minWidth: 60,
  },
  mediumScore: {
    fontSize: theme.fontSize16,
  },
  mediumLabel: {
    fontSize: theme.fontSize12,
  },
  // Large size
  largeContainer: {
    paddingHorizontal: theme.space16,
    paddingVertical: theme.space12,
    minWidth: 80,
  },
  largeScore: {
    fontSize: theme.fontSize24,
  },
  largeLabel: {
    fontSize: theme.fontSize14,
  },
});
