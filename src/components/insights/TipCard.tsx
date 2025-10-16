import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { KidsButton } from '../KidsButton';
import { theme } from '../../theme';
import type { TipInsight } from '../../types/products';

interface TipCardProps {
  tip: TipInsight;
  onActionPress?: () => void;
}

export function TipCard({ tip, onActionPress }: TipCardProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  
  const getCategoryIcon = (category: 'nutrition' | 'safety' | 'alternatives'): string => {
    switch (category) {
      case 'nutrition': return '🥗';
      case 'safety': return '🛡️';
      case 'alternatives': return '🔄';
    }
  };

  const getCategoryColor = (category: 'nutrition' | 'safety' | 'alternatives'): string => {
    switch (category) {
      case 'nutrition': return '#4CAF50';
      case 'safety': return '#FF9800';
      case 'alternatives': return '#2196F3';
    }
  };

  const categoryIcon = getCategoryIcon(tip.category);
  const categoryColor = getCategoryColor(tip.category);

  return (
    <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
      <ThemedView style={styles.header}>
        <ThemedView style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
          <ThemedText style={styles.categoryIcon} fontSize={theme.fontSize16}>
            {categoryIcon}
          </ThemedText>
        </ThemedView>
        
        <ThemedText style={styles.title} fontSize={theme.fontSize16} fontWeight="semiBold">
          {tip.title}
        </ThemedText>
      </ThemedView>

      <ThemedText style={styles.description} fontSize={theme.fontSize14}>
        {tip.description}
      </ThemedText>

      {tip.action_text && onActionPress && (
        <ThemedView style={styles.actionContainer}>
          <KidsButton
            title={tip.action_text}
            onPress={onActionPress}
            style={styles.actionButton}
          />
        </ThemedView>
      )}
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
  categoryBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.space12,
  },
  categoryIcon: {},
  title: {
    flex: 1,
  },
  description: {
    lineHeight: 20,
    marginBottom: theme.space16,
  },
  actionContainer: {
    alignItems: 'flex-start',
  },
  actionButton: {
    paddingHorizontal: theme.space16,
  },
});
