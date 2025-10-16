import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';
import type { ProductDetail, Badge } from '../../types/products';

interface BenefitBadgesProps {
  product: ProductDetail;
}

export function BenefitBadges({ product }: BenefitBadgesProps) {
  const badges = generateBadges(product);
  
  if (badges.length === 0) return null;

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title} fontSize={theme.fontSize16} fontWeight="semiBold">
        Key Features
      </ThemedText>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.badgesContainer}
      >
        {badges.map((badge, index) => (
          <BadgeItem key={index} badge={badge} />
        ))}
      </ScrollView>
    </ThemedView>
  );
}

function BadgeItem({ badge }: { badge: Badge }) {
  const badgeColor = getBadgeBackgroundColor(badge.color);
  
  return (
    <ThemedView style={[styles.badge, { backgroundColor: badgeColor }]}>
      <ThemedText style={styles.badgeIcon} fontSize={theme.fontSize16}>
        {badge.icon}
      </ThemedText>
      <ThemedText style={styles.badgeLabel} fontSize={theme.fontSize12} fontWeight="medium">
        {badge.label}
      </ThemedText>
    </ThemedView>
  );
}

function generateBadges(product: ProductDetail): Badge[] {
  const badges: Badge[] = [];
  
  // Organic badge
  if (product.organic_flag) {
    badges.push({
      type: 'organic',
      label: 'Organic',
      icon: '🌱',
      color: 'green',
    });
  }

  // High protein badge
  const protein = product.nutrition_per_100?.proteins_g;
  if (protein && protein >= 10) {
    badges.push({
      type: 'high_protein',
      label: 'High Protein',
      icon: '💪',
      color: 'green',
    });
  }

  // High fiber badge
  const fiber = product.nutrition_per_100?.fiber_g;
  if (fiber && fiber >= 6) {
    badges.push({
      type: 'high_fiber',
      label: 'High Fiber',
      icon: '🌾',
      color: 'green',
    });
  }

  // Bone support badge (based on calcium and vitamin D)
  const calcium = product.age_band_metrics?.positives?.calcium_pct;
  const vitaminD = product.age_band_metrics?.positives?.vitamin_d_pct;
  if ((calcium && calcium >= 20) || (vitaminD && vitaminD >= 20)) {
    badges.push({
      type: 'bone_support',
      label: 'Bone Support',
      icon: '🦴',
      color: 'green',
    });
  }

  // Brain support badge (based on iron and other nutrients)
  const iron = product.age_band_metrics?.positives?.iron_pct;
  if (iron && iron >= 20) {
    badges.push({
      type: 'brain_support',
      label: 'Brain Support',
      icon: '🧠',
      color: 'green',
    });
  }

  // Sugar spike warning
  const sugarPct = product.age_band_metrics?.sugar_limit_pct;
  if (sugarPct && sugarPct >= 40) {
    badges.push({
      type: 'sugar_spike',
      label: 'Sugar Spike',
      icon: '⚡',
      color: 'orange',
    });
  }

  // Additive alert
  const hasHighRiskAdditives = product.adi_insights?.some(insight => insight.risk_tier >= 2);
  if (hasHighRiskAdditives) {
    badges.push({
      type: 'additive_alert',
      label: 'Additive Alert',
      icon: '🚨',
      color: 'red',
    });
  }

  // Treat classification
  if (product.treat_class === 'occasional') {
    badges.push({
      type: 'treat',
      label: 'Treat',
      icon: '🍬',
      color: 'yellow',
    });
  }

  return badges;
}

function getBadgeBackgroundColor(color: Badge['color']): string {
  switch (color) {
    case 'green': return '#E8F5E8';
    case 'yellow': return '#FFF8E1';
    case 'orange': return '#FFF3E0';
    case 'red': return '#FFEBEE';
    default: return '#F5F5F5';
  }
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.space16,
  },
  title: {
    marginBottom: theme.space12,
  },
  badgesContainer: {
    gap: theme.space8,
    paddingRight: theme.space16,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.space12,
    paddingVertical: theme.space8,
    borderRadius: theme.borderRadius20,
    gap: theme.space4,
  },
  badgeIcon: {},
  badgeLabel: {
    color: '#333',
  },
});
