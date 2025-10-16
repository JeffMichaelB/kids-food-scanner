import React, { useEffect, useState } from 'react';
import { StyleSheet, FlatList, RefreshControl, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { PressableArea } from '../../../components/PressableArea';
import { theme } from '../../../theme';
import { useScanHistoryStore } from '../../../store/scanHistoryStore';
import { useFavoritesStore } from '../../../store/favoritesStore';
import type { ScanEvent, Product } from '../../../types/products';

export default function HistoryScreen() {
  const [activeTab, setActiveTab] = useState<'history' | 'favorites'>('history');
  const { scans, loadHistory, clearHistory, isLoading, error } = useScanHistoryStore();
  const { favorites, loadFavorites, isLoading: favoritesLoading } = useFavoritesStore();
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  useEffect(() => {
    loadHistory();
    loadFavorites();
  }, []);

  const handleRefresh = async () => {
    if (activeTab === 'history') {
      await loadHistory();
    } else {
      await loadFavorites();
    }
  };

  const handleClearHistory = async () => {
    await clearHistory();
  };

  const handleScanPress = (scan: ScanEvent & { product?: Product }) => {
    if (scan.product?.barcode) {
      router.push(`/(kids)/product/${scan.product.barcode}`);
    }
  };

  const renderScanItem = ({ item }: { item: ScanEvent & { product?: Product } }) => (
    <PressableArea
      style={[styles.scanItem, { backgroundColor, borderColor }]}
      onPress={() => handleScanPress(item)}
    >
      <ThemedView style={styles.scanInfo}>
        <ThemedText style={styles.scanName} fontSize={theme.fontSize16} fontWeight="medium">
          {item.product?.name || 'Unknown Product'}
        </ThemedText>
        <ThemedText style={styles.scanBrand} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
          {item.product?.brand || 'No brand'}
        </ThemedText>
        <ThemedText style={styles.scanDate} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
          {formatDate(item.timestamp)}
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.scanMeta}>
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
        
        {item.key_risks.length > 0 && (
          <ThemedView style={styles.riskIndicator}>
            <ThemedText style={styles.riskText} fontSize={theme.fontSize12}>
              ⚠️ {item.key_risks.length} risk{item.key_risks.length > 1 ? 's' : ''}
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </PressableArea>
  );

  const renderEmptyState = () => (
    <ThemedView style={styles.emptyState}>
      <ThemedText style={styles.emptyTitle} fontSize={theme.fontSize20} fontWeight="semiBold">
        No Scans Yet
      </ThemedText>
      <ThemedText style={styles.emptyText} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
        Start scanning products to see your history here
      </ThemedText>
      <KidsButton
        title="Scan Your First Product"
        onPress={() => router.push('/(kids)/scan')}
        style={styles.scanButton}
      />
    </ThemedView>
  );

  const renderSegmentedControl = () => (
    <ThemedView style={styles.segmentedControl}>
      <Pressable
        style={[
          styles.segment,
          activeTab === 'history' && { backgroundColor: primaryColor }
        ]}
        onPress={() => setActiveTab('history')}
      >
        <ThemedText
          fontSize={theme.fontSize16}
          fontWeight={activeTab === 'history' ? 'semiBold' : 'medium'}
          style={[
            styles.segmentText,
            activeTab === 'history' && { color: theme.colorWhite }
          ]}
        >
          History
        </ThemedText>
      </Pressable>
      <Pressable
        style={[
          styles.segment,
          activeTab === 'favorites' && { backgroundColor: primaryColor }
        ]}
        onPress={() => setActiveTab('favorites')}
      >
        <ThemedText
          fontSize={theme.fontSize16}
          fontWeight={activeTab === 'favorites' ? 'semiBold' : 'medium'}
          style={[
            styles.segmentText,
            activeTab === 'favorites' && { color: theme.colorWhite }
          ]}
        >
          Favorites
        </ThemedText>
      </Pressable>
    </ThemedView>
  );

  const renderHeader = () => (
    <ThemedView style={styles.header}>
      {renderSegmentedControl()}
      {activeTab === 'history' && scans.length > 0 && (
        <KidsButton
          title="Clear History"
          onPress={handleClearHistory}
        />
      )}
    </ThemedView>
  );

  if (error) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText fontSize={theme.fontSize18} fontWeight="semiBold">
            Error Loading History
          </ThemedText>
          <ThemedText fontSize={theme.fontSize16} color={theme.color.textSecondary}>
            {error}
          </ThemedText>
          <KidsButton title="Try Again" onPress={handleRefresh} />
        </ThemedView>
      </ThemedView>
    );
  }

  // Convert favorites to scan-like format for consistent rendering
  const favoritesAsScanEvents = favorites.map(product => ({
    id: `fav-${product.id}`,
    user_id: '', // Not needed for display
    product_id: product.id,
    timestamp: new Date().toISOString(), // Use current time as placeholder
    key_risks: [],
    key_benefits: [],
    score_total: product.score_total,
    product: product
  }));

  const currentData = activeTab === 'history' ? scans : favoritesAsScanEvents;
  const currentLoading = activeTab === 'history' ? isLoading : favoritesLoading;

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={currentData}
        renderItem={renderScanItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={currentLoading} onRefresh={handleRefresh} />
        }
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

function formatDate(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return 'Today';
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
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
    marginBottom: theme.space16,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: theme.color.backgroundSecondary.light,
    borderRadius: theme.borderRadius12,
    padding: theme.space4,
    marginBottom: theme.space16,
  },
  segment: {
    flex: 1,
    paddingVertical: theme.space12,
    paddingHorizontal: theme.space16,
    borderRadius: theme.borderRadius6,
    alignItems: 'center',
  },
  segmentText: {
    textAlign: 'center',
  },
  title: {},
  clearButton: {
    paddingHorizontal: theme.space16,
  },
  scanItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space12,
  },
  scanInfo: {
    flex: 1,
  },
  scanName: {
    marginBottom: theme.space4,
  },
  scanBrand: {
    marginBottom: theme.space4,
  },
  scanDate: {},
  scanMeta: {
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
  riskIndicator: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space2,
    backgroundColor: '#FFEBEE',
    borderRadius: theme.borderRadius4,
  },
  riskText: {
    color: '#D32F2F',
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
