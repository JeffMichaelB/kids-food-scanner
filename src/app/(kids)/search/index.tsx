import React, { useState } from 'react';
import { StyleSheet, TextInput, FlatList, Alert } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { PressableArea } from '../../../components/PressableArea';
import { theme } from '../../../theme';
import { edgeClient } from '../../../utils/api/edgeClient';
import { usePremiumStore } from '../../../store/premiumStore';
import type { Product } from '../../../types/products';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  const { isPremium } = usePremiumStore();
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  const textColor = useThemeColor(theme.color.text);

  const handleSearch = async () => {
    if (!isPremium) {
      Alert.alert(
        'Premium Feature',
        'Product search is available with premium subscription.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => router.push('/(kids)/settings') },
        ]
      );
      return;
    }

    if (!query.trim() || query.trim().length < 2) {
      Alert.alert('Search Query', 'Please enter at least 2 characters to search.');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const response = await edgeClient.searchProducts(query.trim(), {
        limit: 20,
        page: 1,
      });
      
      setResults(response.products);
    } catch (error) {
      console.error('Search error:', error);
      if (error instanceof Error && error.message.includes('Premium subscription required')) {
        Alert.alert(
          'Premium Required',
          'Product search requires a premium subscription.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Upgrade', onPress: () => router.push('/(kids)/settings') },
          ]
        );
      } else {
        Alert.alert('Search Failed', 'Unable to search products. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleProductPress = (product: Product) => {
    router.push(`/(kids)/product/${product.barcode}`);
  };

  const renderProductItem = ({ item }: { item: Product }) => (
    <PressableArea
      style={[styles.productItem, { backgroundColor, borderColor }]}
      onPress={() => handleProductPress(item)}
    >
      <ThemedView style={styles.productInfo}>
        <ThemedText style={styles.productName} fontSize={theme.fontSize16} fontWeight="medium">
          {item.name}
        </ThemedText>
        <ThemedText style={styles.brandName} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
          {item.brand || 'No brand'}
        </ThemedText>
        {item.categories.length > 0 && (
          <ThemedText style={styles.categories} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
            {item.categories.slice(0, 2).join(', ')}
          </ThemedText>
        )}
      </ThemedView>
      
      <ThemedView style={styles.productMeta}>
        {item.score_total && (
          <ThemedView style={[
            styles.scoreChip,
            { backgroundColor: getScoreColor(item.score_total) }
          ]}>
            <ThemedText style={styles.scoreText} fontSize={theme.fontSize14} fontWeight="bold">
              {item.score_total}
            </ThemedText>
          </ThemedView>
        )}
        
        {item.organic_flag && (
          <ThemedView style={styles.organicBadge}>
            <ThemedText style={styles.organicText} fontSize={theme.fontSize12}>
              🌱 Organic
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </PressableArea>
  );

  const renderEmptyState = () => {
    if (!hasSearched) {
      return (
        <ThemedView style={styles.emptyState}>
          <ThemedText style={styles.emptyTitle} fontSize={theme.fontSize20} fontWeight="semiBold">
            Search Products
          </ThemedText>
          <ThemedText style={styles.emptyText} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
            {isPremium 
              ? 'Enter a product name or brand to search our database'
              : 'Upgrade to premium to search for products by name or brand'
            }
          </ThemedText>
          {!isPremium && (
            <KidsButton
              title="Upgrade to Premium"
              onPress={() => router.push('/(kids)/settings')}
              style={styles.upgradeButton}
            />
          )}
        </ThemedView>
      );
    }

    if (results.length === 0) {
      return (
        <ThemedView style={styles.emptyState}>
          <ThemedText style={styles.emptyTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            No Results Found
          </ThemedText>
          <ThemedText style={styles.emptyText} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
            Try searching with different keywords or check the spelling.
          </ThemedText>
        </ThemedView>
      );
    }

    return null;
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.searchSection}>
        <ThemedText style={styles.title} fontSize={theme.fontSize24} fontWeight="bold">
          Search Products
        </ThemedText>
        
        <ThemedView style={styles.searchContainer}>
          <TextInput
            style={[
              styles.searchInput,
              {
                color: textColor,
                backgroundColor: backgroundColor,
                borderColor: borderColor,
              },
            ]}
            value={query}
            onChangeText={setQuery}
            placeholder="Search by product name or brand..."
            placeholderTextColor={useThemeColor(theme.color.textSecondary)}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            editable={isPremium}
          />
          
          <KidsButton
            title={isLoading ? "Searching..." : "Search"}
            onPress={handleSearch}
            disabled={isLoading || !query.trim() || query.trim().length < 2}
            style={styles.searchButton}
          />
        </ThemedView>
      </ThemedView>

      <FlatList
        data={results}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

function getScoreColor(score: number): string {
  if (score >= 80) return '#4CAF50'; // Green
  if (score >= 60) return '#FF9800'; // Orange
  return '#F44336'; // Red
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchSection: {
    padding: theme.space16,
    paddingBottom: theme.space8,
  },
  title: {
    marginBottom: theme.space16,
  },
  searchContainer: {
    gap: theme.space12,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    fontSize: theme.fontSize16,
    fontFamily: theme.fontFamily,
  },
  searchButton: {},
  listContent: {
    padding: theme.space16,
    paddingTop: theme.space8,
    flexGrow: 1,
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    marginBottom: theme.space4,
  },
  brandName: {
    marginBottom: theme.space2,
  },
  categories: {},
  productMeta: {
    alignItems: 'flex-end',
    gap: theme.space4,
  },
  scoreChip: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space4,
    borderRadius: theme.borderRadius6,
  },
  scoreText: {
    color: 'white',
  },
  organicBadge: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space2,
    backgroundColor: '#E8F5E8',
    borderRadius: theme.borderRadius4,
  },
  organicText: {
    color: '#2E7D32',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.space24,
  },
  emptyTitle: {
    marginBottom: theme.space8,
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: theme.space24,
    lineHeight: 24,
  },
  upgradeButton: {},
});
