import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { KidsIconButton } from '../../../components/KidsIconButton';
import { ScoreHeader } from '../../../components/products/ScoreHeader';
import { BenefitBadges } from '../../../components/products/BenefitBadges';
import { NutrientSnapshotTable } from '../../../components/products/NutrientSnapshotTable';
import { TreatBanner } from '../../../components/products/TreatBanner';
import { AdditiveInsightItem } from '../../../components/products/AdditiveInsightItem';
import { AlternativesCarousel } from '../../../components/products/AlternativesCarousel';
import { theme } from '../../../theme';
import { edgeClient } from '../../../utils/api/edgeClient';
import { productCache } from '../../../utils/cache/productCache';
import { useChildProfileStore } from '../../../store/childProfileStore';
import { useFavoritesStore } from '../../../store/favoritesStore';
import { usePremiumStore } from '../../../store/premiumStore';
import type { ProductDetail, ExpertSummary, Alternative } from '../../../types/products';

export default function ProductDetailScreen() {
  const { barcode } = useLocalSearchParams<{ barcode: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [expertSummary, setExpertSummary] = useState<ExpertSummary | null>(null);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isLoadingAlternatives, setIsLoadingAlternatives] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { profile } = useChildProfileStore();
  const { addFavorite, removeFavorite, isFavorite } = useFavoritesStore();
  const { isPremium } = usePremiumStore();
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  const isProductFavorited = product ? isFavorite(product.id) : false;

  useEffect(() => {
    if (barcode) {
      loadProduct();
    }
  }, [barcode]);

  useEffect(() => {
    if (product && profile?.child_age_band_key) {
      loadExpertSummary();
      if (product.score_total && product.score_total < 70) {
        loadAlternatives();
      }
    }
  }, [product, profile?.child_age_band_key]);

  const loadProduct = async () => {
    if (!barcode) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Check cache first
      let productData = await productCache.get(barcode);
      
      if (!productData) {
        // Fetch from API
        const response = await edgeClient.fetchAndScore(barcode);
        productData = response.product;
        
        // Cache the result
        await productCache.set(barcode, productData);
      }
      
      setProduct(productData);
    } catch (error) {
      console.error('Error loading product:', error);
      setError(error instanceof Error ? error.message : 'Failed to load product');
    } finally {
      setIsLoading(false);
    }
  };

  const loadExpertSummary = async () => {
    if (!product || !profile?.child_age_band_key) return;
    
    setIsLoadingSummary(true);
    
    try {
      const summary = await edgeClient.getExpertSummary(
        product.id,
        profile.child_age_band_key
      );
      setExpertSummary({
        product_id: product.id,
        age_band_key: profile.child_age_band_key,
        locale: 'en',
        excerpt_short: summary.excerpt_short,
        summary_full: summary.summary_full,
        updated_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error loading expert summary:', error);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const loadAlternatives = async () => {
    if (!product) return;
    
    setIsLoadingAlternatives(true);
    
    try {
      const response = await edgeClient.findAlternatives(product.id);
      setAlternatives(response.alternatives);
    } catch (error) {
      console.error('Error loading alternatives:', error);
    } finally {
      setIsLoadingAlternatives(false);
    }
  };

  const handleFavoriteToggle = async () => {
    if (!product) return;
    
    try {
      if (isProductFavorited) {
        await removeFavorite(product.id);
      } else {
        await addFavorite(product);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorites');
    }
  };

  const handleViewAlternatives = () => {
    if (!isPremium) {
      Alert.alert(
        'Premium Feature',
        'Upgrade to premium to see healthier alternatives!',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => router.push('/(kids)/settings') },
        ]
      );
      return;
    }
    
    // TODO: Navigate to alternatives screen
    Alert.alert('Coming Soon', 'Alternatives view will be available soon!');
  };

  const handleRefresh = async () => {
    await loadProduct();
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ThemedText fontSize={theme.fontSize18}>Loading product...</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  if (error || !product) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText fontSize={theme.fontSize18} fontWeight="semiBold">
            Product Not Found
          </ThemedText>
          <ThemedText fontSize={theme.fontSize16} color={theme.color.textSecondary}>
            {error || 'Unable to load product information'}
          </ThemedText>
          <KidsButton title="Try Again" onPress={loadProduct} />
          <KidsButton title="Go Back" onPress={() => router.back()} />
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
      }
    >
      <ThemedView style={styles.content}>
        {/* Header with favorite button */}
        <ThemedView style={styles.header}>
          <KidsIconButton
            name={isProductFavorited ? 'heart' : 'heart-outline'}
            onPress={handleFavoriteToggle}
            style={[styles.favoriteKidsButton, { backgroundColor }]}
          />
        </ThemedView>

        {/* Treat Banner */}
        {product.treat_class && (
          <TreatBanner treatClass={product.treat_class} productName={product.name} />
        )}

        {/* Score Header */}
        <ScoreHeader product={product} />

        {/* Benefit Badges */}
        <BenefitBadges product={product} />

        {/* Nutrient Snapshot */}
        {profile?.child_age_band_key && (
          <NutrientSnapshotTable 
            product={product} 
            ageBand={profile.child_age_band_key} 
          />
        )}

        {/* Additive Insights */}
        {product.adi_insights && product.adi_insights.length > 0 && (
          <ThemedView style={styles.additivesSection}>
            <ThemedText style={styles.cardTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
              Additive Information
            </ThemedText>
            {product.adi_insights.map((insight, index) => (
              <AdditiveInsightItem key={index} insight={insight} />
            ))}
          </ThemedView>
        )}

        {/* Expert Summary */}
        <ThemedView style={[styles.summaryCard, { backgroundColor, borderColor }]}>
          <ThemedText style={styles.cardTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            Why this matters for your child
          </ThemedText>
          
          {isLoadingSummary ? (
            <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              Generating personalized insights...
            </ThemedText>
          ) : expertSummary ? (
            <ThemedView>
              <ThemedText style={styles.summaryText} fontSize={theme.fontSize14}>
                {isPremium ? expertSummary.summary_full : expertSummary.excerpt_short}
              </ThemedText>
              
              {!isPremium && (
                <ThemedView style={styles.upgradePrompt}>
                  <ThemedText fontSize={theme.fontSize12} color={theme.color.textSecondary}>
                    Upgrade for full expert analysis
                  </ThemedText>
                  <KidsButton
                    title="Upgrade"
                    onPress={() => router.push('/(kids)/settings')}
                    style={styles.upgradeKidsButton}
                  />
                </ThemedView>
              )}
            </ThemedView>
          ) : (
            <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              Expert insights not available
            </ThemedText>
          )}
        </ThemedView>

        {/* Alternatives */}
        {product.score_total && product.score_total < 70 && (
          <ThemedView style={styles.alternativesSection}>
            {isLoadingAlternatives ? (
              <ThemedView style={[styles.alternativesCard, { backgroundColor, borderColor }]}>
                <ThemedText style={styles.cardTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
                  Finding Alternatives...
                </ThemedText>
              </ThemedView>
            ) : alternatives.length > 0 ? (
              <AlternativesCarousel alternatives={alternatives} />
            ) : (
              <ThemedView style={[styles.alternativesCard, { backgroundColor, borderColor }]}>
                <ThemedText style={styles.cardTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
                  Healthier Alternatives
                </ThemedText>
                
                <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                  {isPremium 
                    ? "No alternatives found in our database yet" 
                    : "Upgrade to see healthier alternatives"
                  }
                </ThemedText>
                
                {!isPremium && (
                  <KidsButton
                    title="Upgrade to See Alternatives"
                    onPress={handleViewAlternatives}
                    style={styles.alternativesKidsButton}
                  />
                )}
              </ThemedView>
            )}
          </ThemedView>
        )}

        {/* Product Details */}
        <ThemedView style={[styles.detailsCard, { backgroundColor, borderColor }]}>
          <ThemedText style={styles.cardTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            Product Details
          </ThemedText>
          
          <ThemedView style={styles.detailRow}>
            <ThemedText fontSize={theme.fontSize14} fontWeight="medium">Barcode:</ThemedText>
            <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              {product.barcode}
            </ThemedText>
          </ThemedView>
          
          {product.quantity && (
            <ThemedView style={styles.detailRow}>
              <ThemedText fontSize={theme.fontSize14} fontWeight="medium">Quantity:</ThemedText>
              <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                {product.quantity}
              </ThemedText>
            </ThemedView>
          )}
          
          {product.categories.length > 0 && (
            <ThemedView style={styles.detailRow}>
              <ThemedText fontSize={theme.fontSize14} fontWeight="medium">Categories:</ThemedText>
              <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                {product.categories.slice(0, 3).join(', ')}
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: theme.space16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: theme.space16,
  },
  favoriteKidsButton: {
    borderRadius: theme.borderRadius20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.space24,
    gap: theme.space16,
  },
  summaryCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space16,
  },
  additivesSection: {
    marginBottom: theme.space16,
  },
  alternativesSection: {
    marginBottom: theme.space16,
  },
  alternativesCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space16,
  },
  detailsCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space16,
  },
  cardTitle: {
    marginBottom: theme.space12,
  },
  summaryText: {
    lineHeight: 20,
    marginBottom: theme.space12,
  },
  upgradePrompt: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.space12,
    borderTopWidth: 1,
    borderTopColor: theme.color.border.light,
  },
  upgradeKidsButton: {
    paddingHorizontal: theme.space16,
  },
  alternativesKidsButton: {
    marginTop: theme.space12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.space8,
  },
});
