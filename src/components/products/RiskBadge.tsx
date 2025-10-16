import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView, ThemedText } from '../Themed';
import { theme } from '../../theme';
import type { BadgeType } from '../../types/products';

interface RiskBadgeProps {
  type: BadgeType;
  label?: string;
  size?: 'small' | 'medium';
}

export function RiskBadge({ type, label, size = 'medium' }: RiskBadgeProps) {
  const getBadgeConfig = (type: BadgeType) => {
    switch (type) {
      case 'sugar_spike':
        return {
          icon: '🍬',
          color: '#F44336',
          defaultLabel: 'High Sugar',
        };
      case 'additive_alert':
        return {
          icon: '⚠️',
          color: '#FF9800',
          defaultLabel: 'Additives',
        };
      case 'treat':
        return {
          icon: '🍭',
          color: '#FF9800',
          defaultLabel: 'Treat',
        };
      case 'bone_support':
        return {
          icon: '🦴',
          color: '#4CAF50',
          defaultLabel: 'Bone Support',
        };
      case 'brain_support':
        return {
          icon: '🧠',
          color: '#2196F3',
          defaultLabel: 'Brain Support',
        };
      case 'organic':
        return {
          icon: '🌱',
          color: '#4CAF50',
          defaultLabel: 'Organic',
        };
      case 'high_protein':
        return {
          icon: '💪',
          color: '#4CAF50',
          defaultLabel: 'High Protein',
        };
      case 'high_fiber':
        return {
          icon: '🌾',
          color: '#4CAF50',
          defaultLabel: 'High Fiber',
        };
      default:
        return {
          icon: '❓',
          color: '#9E9E9E',
          defaultLabel: 'Unknown',
        };
    }
  };

  const config = getBadgeConfig(type);
  const displayLabel = label || config.defaultLabel;

  const styleContainer = size === 'small' ? styles.containerSmall : styles.containerMedium;
  const styleIcon = size === 'small' ? styles.iconSmall : styles.iconMedium;
  const styleLabel = size === 'small' ? styles.labelSmall : styles.labelMedium;

  return (
    <ThemedView style={[styles.container, styleContainer, { backgroundColor: config.color }]}>
      <ThemedText style={[styles.icon, styleIcon]}>
        {config.icon}
      </ThemedText>
      <ThemedText style={[styles.label, styleLabel]}>
        {displayLabel}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.borderRadius20,
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space4,
  },
  icon: {},
  label: {
    color: 'white',
    fontWeight: '600',
    marginLeft: theme.space4,
  },
  // Small size
  containerSmall: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space2,
  },
  iconSmall: {
    fontSize: theme.fontSize12,
  },
  labelSmall: {
    fontSize: theme.fontSize10,
  },
  // Medium size
  containerMedium: {
    paddingHorizontal: theme.space12,
    paddingVertical: theme.space4,
  },
  iconMedium: {
    fontSize: theme.fontSize14,
  },
  labelMedium: {
    fontSize: theme.fontSize12,
  },
});
