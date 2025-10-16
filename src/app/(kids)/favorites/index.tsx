import React, { useEffect } from 'react';
import { StyleSheet, FlatList, Alert } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { KidsIconButton } from '../../../components/KidsIconButton';
import { PressableArea } from '../../../components/PressableArea';
import { theme } from '../../../theme';
import { useFavoritesStore } from '../../../store/favoritesStore';
import type { Product } from '../../../types/products';

export default function FavoritesScreen() {
  const { favorites, loadFavorites, removeFavorite, clearFavorites, isLoading, error } = useFavoritesStore();
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleProductPress = (product: Product) => {
    router.push(`/(kids)/product/${product.barcode}`);
  };

  const handleRemoveFavorite = async (product: Product) => {
    Alert.alert(
      'Remove Favorite',
      `Remove "${product.name}" from favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeFavorite(product.id),
        },
      ]
    );
  };

  const handleClearAll = async () => {
    Alert.alert(
      'Clear All Favorites',
      'Are you sure you want to remove all favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: clearFavorites,
        },
      ]
    );
  };

  const renderFavoriteItem = ({ item }: { item: Product }) => (
    <ThemedView style={[styles.favoriteItem, { backgroundColor, borderColor }]}>
      <PressableArea
        style={styles.favoriteContent}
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
      
      <KidsIconButton
        name="heart"
        onPress={() => handleRemoveFavorite(item)}
        style={styles.removeButton}
        size={20}
      />
    </ThemedView>
  );

  const renderEmptyState = () => (
    <ThemedView style={styles.emptyState}>
      <ThemedText style={styles.emptyTitle} fontSize={theme.fontSize20} fontWeight="semiBold">
        No Favorites Yet
      </ThemedText>
      <ThemedText style={styles.emptyText} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
        Heart products while scanning to save them here for quick access
      </ThemedText>
      <KidsButton
        title="Start Scanning"
        onPress={() => router.push('/(kids)/scan')}
        style={styles.scanButton}
      />
    </ThemedView>
  );

  const renderHeader = () => (
    <ThemedView style={styles.header}>
      <ThemedText style={styles.title} fontSize={theme.fontSize24} fontWeight="bold">
        Favorites
      </ThemedText>
      {favorites.length > 0 && (
        <KidsButton
          title="Clear All"
          onPress={handleClearAll}
          style={styles.clearButton}
        />
      )}
    </ThemedView>
  );

  if (error) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText fontSize={theme.fontSize18} fontWeight="semiBold">
            Error Loading Favorites
          </ThemedText>
          <ThemedText fontSize={theme.fontSize16} color={theme.color.textSecondary}>
            {error}
          </ThemedText>
          <KidsButton title="Try Again" onPress={loadFavorites} />
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={favorites}
        renderItem={renderFavoriteItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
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
  listContent: {
    padding: theme.space16,
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.space16,
  },
  title: {},
  clearButton: {
    paddingHorizontal: theme.space16,
  },
  favoriteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space12,
  },
  favoriteContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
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
  removeButton: {
    marginLeft: theme.space12,
    backgroundColor: '#FFEBEE',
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
  scanButton: {},
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.space24,
    gap: theme.space16,
  },
});
