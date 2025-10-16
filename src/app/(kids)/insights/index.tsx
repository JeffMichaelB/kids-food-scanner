import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { theme } from '../../../theme';
import { useChildProfileStore } from '../../../store/childProfileStore';
import { useScanHistoryStore } from '../../../store/scanHistoryStore';
import { usePremiumStore } from '../../../store/premiumStore';
import type { TrendInsight, TipInsight } from '../../../types/products';

export default function InsightsScreen() {
  const { profile } = useChildProfileStore();
  const { scans, loadHistory, isLoading } = useScanHistoryStore();
  const { isPremium } = usePremiumStore();
  
  const [trends, setTrends] = useState<TrendInsight[]>([]);
  const [tips, setTips] = useState<TipInsight[]>([]);
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (scans.length > 0) {
      generateInsights();
    }
  }, [scans, isPremium]);

  const generateInsights = () => {
    const recentScans = scans.slice(0, isPremium ? 50 : 10);
    const newTrends: TrendInsight[] = [];
    const newTips: TipInsight[] = [];

    // Calculate average score
    const scores = recentScans.filter(scan => scan.score_total).map(scan => scan.score_total!);
    if (scores.length > 0) {
      const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      newTrends.push({
        id: 'avg_score',
        title: 'Average Score',
        description: `Your recent scans average ${avgScore}/100`,
        trend_direction: avgScore >= 70 ? 'up' : avgScore >= 50 ? 'stable' : 'down',
        value: avgScore.toString(),
        period: isPremium ? 'Last 50 scans' : 'Last 10 scans',
      });
    }

    // Count high-risk products
    const highRiskCount = recentScans.filter(scan => 
      scan.key_risks && scan.key_risks.length > 0
    ).length;
    
    if (recentScans.length > 0) {
      const riskPercentage = Math.round((highRiskCount / recentScans.length) * 100);
      newTrends.push({
        id: 'risk_products',
        title: 'Products with Risks',
        description: `${riskPercentage}% of scanned products had risk alerts`,
        trend_direction: riskPercentage < 20 ? 'up' : riskPercentage < 50 ? 'stable' : 'down',
        value: `${highRiskCount}/${recentScans.length}`,
        period: 'Recent scans',
      });
    }

    // Generate tips based on scan patterns
    if (highRiskCount > recentScans.length * 0.5) {
      newTips.push({
        id: 'reduce_risks',
        title: 'Focus on Safer Options',
        description: 'Many of your recent scans had risk alerts. Try looking for products with fewer additives and artificial ingredients.',
        category: 'safety',
      });
    }

    if (scores.length > 0 && scores.reduce((a, b) => a + b, 0) / scores.length < 60) {
      newTips.push({
        id: 'improve_nutrition',
        title: 'Boost Nutrition Quality',
        description: 'Consider choosing products with higher protein, fiber, and essential nutrients for better overall nutrition.',
        action_text: 'Learn more about nutrition',
        category: 'nutrition',
      });
    }

    // Add general tips
    if (newTips.length === 0) {
      newTips.push({
        id: 'keep_scanning',
        title: 'Great Job Scanning!',
        description: 'Keep using the scanner to make informed choices and discover healthier alternatives.',
        category: 'nutrition',
      });
    }

    setTrends(newTrends);
    setTips(newTips);
  };

  const handleRefresh = async () => {
    await loadHistory();
  };

  const handleUpgrade = () => {
    router.push('/(kids)/settings');
  };

  const renderTrendCard = (trend: TrendInsight) => (
    <ThemedView key={trend.id} style={[styles.trendCard, { backgroundColor, borderColor }]}>
      <ThemedView style={styles.trendHeader}>
        <ThemedText style={styles.trendTitle} fontSize={theme.fontSize16} fontWeight="semiBold">
          {trend.title}
        </ThemedText>
        <ThemedText style={styles.trendValue} fontSize={theme.fontSize20} fontWeight="bold">
          {trend.value} {getTrendIcon(trend.trend_direction)}
        </ThemedText>
      </ThemedView>
      
      <ThemedText style={styles.trendDescription} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
        {trend.description}
      </ThemedText>
      
      <ThemedText style={styles.trendPeriod} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
        {trend.period}
      </ThemedText>
    </ThemedView>
  );

  const renderTipCard = (tip: TipInsight) => (
    <ThemedView key={tip.id} style={[styles.tipCard, { backgroundColor, borderColor }]}>
      <ThemedText style={styles.tipTitle} fontSize={theme.fontSize16} fontWeight="semiBold">
        {getCategoryIcon(tip.category)} {tip.title}
      </ThemedText>
      
      <ThemedText style={styles.tipDescription} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
        {tip.description}
      </ThemedText>
      
      {tip.action_text && (
        <KidsButton
          title={tip.action_text}
          onPress={() => {/* TODO: Handle tip action */}}
          style={styles.tipKidsButton}
        />
      )}
    </ThemedView>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
      }
    >
      <ThemedView style={styles.content}>
        <ThemedText style={styles.title} fontSize={theme.fontSize24} fontWeight="bold">
          Insights for {profile?.name}
        </ThemedText>

        {!isPremium && (
          <ThemedView style={[styles.upgradeCard, { backgroundColor: '#FFF3E0', borderColor: '#FFB74D' }]}>
            <ThemedText style={styles.upgradeTitle} fontSize={theme.fontSize16} fontWeight="semiBold">
              ✨ Get Advanced Insights
            </ThemedText>
            <ThemedText style={styles.upgradeText} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              Upgrade to premium for detailed trends, personalized recommendations, and nutrition tracking over time.
            </ThemedText>
            <KidsButton
              title="Upgrade to Premium"
              onPress={handleUpgrade}
              style={styles.upgradeKidsButton}
            />
          </ThemedView>
        )}

        {scans.length === 0 ? (
          <ThemedView style={[styles.emptyState, { backgroundColor, borderColor }]}>
            <ThemedText style={styles.emptyTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
              No Data Yet
            </ThemedText>
            <ThemedText style={styles.emptyText} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              Start scanning products to see personalized insights and trends for {profile?.name}.
            </ThemedText>
            <KidsButton
              title="Scan Your First Product"
              onPress={() => router.push('/(kids)/scan')}
              style={styles.scanKidsButton}
            />
          </ThemedView>
        ) : (
          <>
            {/* Trends Section */}
            {trends.length > 0 && (
              <ThemedView style={styles.section}>
                <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
                  Trends
                </ThemedText>
                <ThemedView style={styles.trendsGrid}>
                  {trends.map(renderTrendCard)}
                </ThemedView>
              </ThemedView>
            )}

            {/* Tips Section */}
            {tips.length > 0 && (
              <ThemedView style={styles.section}>
                <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
                  Tips & Recommendations
                </ThemedText>
                <ThemedView style={styles.tipsContainer}>
                  {tips.map(renderTipCard)}
                </ThemedView>
              </ThemedView>
            )}
          </>
        )}
      </ThemedView>
    </ScrollView>
  );
}

function getTrendIcon(direction: 'up' | 'down' | 'stable'): string {
  switch (direction) {
    case 'up': return '📈';
    case 'down': return '📉';
    case 'stable': return '➡️';
  }
}

function getCategoryIcon(category: 'nutrition' | 'safety' | 'alternatives'): string {
  switch (category) {
    case 'nutrition': return '🥗';
    case 'safety': return '🛡️';
    case 'alternatives': return '🔄';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: theme.space16,
  },
  title: {
    marginBottom: theme.space16,
  },
  upgradeCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space16,
  },
  upgradeTitle: {
    marginBottom: theme.space8,
  },
  upgradeText: {
    marginBottom: theme.space12,
    lineHeight: 20,
  },
  upgradeKidsButton: {},
  section: {
    marginBottom: theme.space24,
  },
  sectionTitle: {
    marginBottom: theme.space12,
  },
  trendsGrid: {
    gap: theme.space12,
  },
  trendCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.space8,
  },
  trendTitle: {},
  trendValue: {},
  trendDescription: {
    marginBottom: theme.space4,
    lineHeight: 20,
  },
  trendPeriod: {},
  tipsContainer: {
    gap: theme.space12,
  },
  tipCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
  },
  tipTitle: {
    marginBottom: theme.space8,
  },
  tipDescription: {
    marginBottom: theme.space12,
    lineHeight: 20,
  },
  tipKidsButton: {},
  emptyState: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space24,
    alignItems: 'center',
  },
  emptyTitle: {
    marginBottom: theme.space8,
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: theme.space16,
    lineHeight: 20,
  },
  scanKidsButton: {},
});
