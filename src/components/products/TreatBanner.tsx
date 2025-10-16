import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';

interface TreatBannerProps {
  treatClass: 'occasional' | 'regular' | 'frequent';
  productName: string;
}

export function TreatBanner({ treatClass, productName }: TreatBannerProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  
  if (treatClass !== 'occasional') {
    return null; // Only show banner for occasional treats
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: useThemeColor({ light: '#FFF3E0', dark: '#4A2F00' }) }]}>
      <ThemedText style={styles.emoji} fontSize={theme.fontSize20}>
        🍭
      </ThemedText>
      
      <ThemedView style={styles.content}>
        <ThemedText style={styles.title} fontSize={theme.fontSize14} fontWeight="semiBold" color={{ light: '#E65100', dark: '#FFB74D' }}>
          Occasional Treat
        </ThemedText>
        
        <ThemedText style={styles.message} fontSize={theme.fontSize12} color={{ light: '#BF360C', dark: '#FFCC80' }}>
          {productName} is best enjoyed as a special treat! It's perfectly fine to have occasionally as part of a balanced diet.
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  emoji: {
    marginRight: theme.space12,
  },
  content: {
    flex: 1,
  },
  title: {
    marginBottom: theme.space4,
  },
  message: {
    lineHeight: 16,
  },
});
