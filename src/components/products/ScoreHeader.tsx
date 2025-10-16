import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';
import type { ProductDetail } from '../../types/products';

interface ScoreHeaderProps {
  product: ProductDetail;
}

export function ScoreHeader({ product }: ScoreHeaderProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  
  const score = product.score_total || 0;
  const scoreColor = getScoreColor(score);
  const scoreLabel = getScoreLabel(score, product.good_better_best);

  return (
    <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
      <ThemedView style={styles.scoreSection}>
        <ThemedView style={[styles.scoreCircle, { backgroundColor: scoreColor }]}>
          <ThemedText style={styles.scoreNumber} fontSize={theme.fontSize32} fontWeight="bold">
            {score}
          </ThemedText>
        </ThemedView>
        
        <ThemedView style={styles.scoreInfo}>
          <ThemedText style={styles.scoreLabel} fontSize={theme.fontSize18} fontWeight="semiBold">
            {scoreLabel}
          </ThemedText>
          <ThemedText style={styles.productName} fontSize={theme.fontSize16} fontWeight="medium">
            {product.name}
          </ThemedText>
          {product.brand && (
            <ThemedText style={styles.brandName} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              {product.brand}
            </ThemedText>
          )}
        </ThemedView>
      </ThemedView>

      {product.treat_class === 'occasional' && (
        <ThemedView style={[styles.treatBanner, { backgroundColor: '#FFF3CD', borderColor: '#FFEAA7' }]}>
          <ThemedText style={styles.treatText} fontSize={theme.fontSize14} color={{ light: '#856404', dark: '#856404' }}>
            🍬 Occasional Treat - enjoy in moderation
          </ThemedText>
        </ThemedView>
      )}
    </ThemedView>
  );
}

function getScoreColor(score: number): string {
  if (score >= 80) return '#4CAF50'; // Green
  if (score >= 60) return '#FF9800'; // Orange
  if (score >= 40) return '#FF5722'; // Red-Orange
  return '#F44336'; // Red
}

function getScoreLabel(score: number, goodBetterBest?: string): string {
  if (goodBetterBest) {
    switch (goodBetterBest) {
      case 'best': return '🌟 Best Choice';
      case 'better': return '👍 Better Choice';
      case 'good': return '✅ Good Choice';
    }
  }

  if (score >= 80) return '🌟 Excellent';
  if (score >= 60) return '👍 Good';
  if (score >= 40) return '⚠️ Fair';
  return '❌ Poor';
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space16,
  },
  scoreSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space16,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreNumber: {
    color: 'white',
  },
  scoreInfo: {
    flex: 1,
  },
  scoreLabel: {
    marginBottom: theme.space4,
  },
  productName: {
    marginBottom: theme.space2,
  },
  brandName: {},
  treatBanner: {
    marginTop: theme.space12,
    padding: theme.space8,
    borderRadius: theme.borderRadius6,
    borderWidth: 1,
  },
  treatText: {
    textAlign: 'center',
    fontWeight: '600',
  },
});
