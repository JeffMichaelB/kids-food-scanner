import React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';
import type { Alternative } from '../../types/products';

interface AlternativesCarouselProps {
  alternatives: Alternative[];
  onAlternativePress?: (alternative: Alternative) => void;
}

export function AlternativesCarousel({ alternatives, onAlternativePress }: AlternativesCarouselProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);

  const handleAlternativePress = (alternative: Alternative) => {
    if (onAlternativePress) {
      onAlternativePress(alternative);
    } else {
      router.push(`/(kids)/product/${alternative.barcode}`);
    }
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return '#4CAF50'; // Green
    if (score >= 60) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const renderImprovement = (key: string, value: string) => {
    const isImprovement = value.startsWith('-') || value.includes('less') || value.includes('fewer');
    const color = isImprovement ? '#4CAF50' : '#FF9800';
    
    return (
      <ThemedView key={key} style={styles.improvementItem}>
        <ThemedText style={[styles.improvementText, { color }]} fontSize={theme.fontSize10}>
          {value}
        </ThemedText>
      </ThemedView>
    );
  };

  if (alternatives.length === 0) {
    return (
      <ThemedView style={[styles.emptyContainer, { backgroundColor, borderColor }]}>
        <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
          No alternatives found
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title} fontSize={theme.fontSize16} fontWeight="semiBold">
        Healthier Alternatives
      </ThemedText>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {alternatives.map((alternative) => (
          <TouchableOpacity
            key={alternative.product_id}
            style={[styles.alternativeCard, { backgroundColor, borderColor }]}
            onPress={() => handleAlternativePress(alternative)}
            activeOpacity={0.7}
          >
            <ThemedView style={styles.cardHeader}>
              <ThemedText style={styles.productName} fontSize={theme.fontSize14} fontWeight="medium" numberOfLines={2}>
                {alternative.name}
              </ThemedText>
              
              <ThemedView style={[
                styles.scoreChip,
                { backgroundColor: getScoreColor(alternative.score_total) }
              ]}>
                <ThemedText style={styles.scoreText} fontSize={theme.fontSize12} fontWeight="bold">
                  {alternative.score_total}
                </ThemedText>
              </ThemedView>
            </ThemedView>

            {alternative.brand && (
              <ThemedText style={styles.brandName} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
                {alternative.brand}
              </ThemedText>
            )}

            <ThemedView style={styles.improvementsContainer}>
        <ThemedText style={styles.improvementsTitle} fontSize={theme.fontSize12} fontWeight="medium">
                Improvements:
              </ThemedText>
              
              <ThemedView style={styles.improvementsList}>
                {Object.entries(alternative.metric_deltas)
                  .filter(([_, value]) => value !== undefined)
                  .slice(0, 3)
                  .map(([key, value]) => renderImprovement(key, value!))}
              </ThemedView>
            </ThemedView>

            <ThemedView style={styles.cardFooter}>
        <ThemedText style={styles.tapHint} fontSize={theme.fontSize10} color={theme.color.textSecondary}>
                Tap to view details
              </ThemedText>
            </ThemedView>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.space16,
  },
  title: {
    marginBottom: theme.space12,
    paddingHorizontal: theme.space16,
  },
  scrollContent: {
    paddingHorizontal: theme.space16,
    gap: theme.space12,
  },
  alternativeCard: {
    width: 240,
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: theme.space8,
  },
  productName: {
    flex: 1,
    marginRight: theme.space8,
  },
  scoreChip: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space2,
    borderRadius: theme.borderRadius4,
    minWidth: 32,
    alignItems: 'center',
  },
  scoreText: {
    color: 'white',
  },
  brandName: {
    marginBottom: theme.space12,
  },
  improvementsContainer: {
    marginBottom: theme.space12,
  },
  improvementsTitle: {
    marginBottom: theme.space8,
  },
  improvementsList: {
    gap: theme.space4,
  },
  improvementItem: {},
  improvementText: {
    fontWeight: '600',
  },
  cardFooter: {
    alignItems: 'center',
  },
  tapHint: {
    fontStyle: 'italic',
  },
  emptyContainer: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space24,
    alignItems: 'center',
    marginBottom: theme.space16,
  },
});
