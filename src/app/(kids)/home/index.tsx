import React, { useEffect } from 'react';
import { StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { PressableArea } from '../../../components/PressableArea';
import { theme } from '../../../theme';
import { useChildProfileStore } from '../../../store/childProfileStore';
import { useScanHistoryStore } from '../../../store/scanHistoryStore';
import { usePremiumStore } from '../../../store/premiumStore';

export default function HomeScreen() {
  const { profile, loadProfile } = useChildProfileStore();
  const { scans, loadHistory, isLoading: historyLoading } = useScanHistoryStore();
  const { isPremium, dailyScansUsed, dailyScansLimit, loadEntitlements, checkUsageQuota } = usePremiumStore();
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  useEffect(() => {
    loadProfile();
    loadHistory(5); // Load recent 5 scans
    loadEntitlements();
    checkUsageQuota();
  }, []);

  const handleRefresh = async () => {
    await Promise.all([
      loadProfile(),
      loadHistory(5),
      loadEntitlements(),
      checkUsageQuota(),
    ]);
  };

  const handleScanPress = () => {
    router.push('/(kids)/scan');
  };

  const handleViewAllHistory = () => {
    router.push('/(kids)/history');
  };

  const handleUpgrade = () => {
    // TODO: Navigate to premium upgrade screen
    router.push('/(kids)/settings');
  };

  const recentScans = scans.slice(0, 3);
  const todayScans = scans.filter(scan => {
    const today = new Date().toDateString();
    const scanDate = new Date(scan.timestamp).toDateString();
    return today === scanDate;
  });

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={historyLoading} onRefresh={handleRefresh} />
      }
    >
      <ThemedView style={styles.content}>
        {/* Welcome Section */}
        <ThemedView style={styles.welcomeSection}>
          <ThemedText style={styles.welcomeText} fontSize={theme.fontSize24} fontWeight="bold">
            Hello, {profile?.name || 'there'}! 👋
          </ThemedText>
          <ThemedText style={styles.subtitleText} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
            Ready to scan some healthy foods?
          </ThemedText>
        </ThemedView>

        {/* Quick Stats */}
        <ThemedView style={[styles.statsCard, { backgroundColor, borderColor }]}>
          <ThemedText style={styles.cardTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            Today's Activity
          </ThemedText>
          
          <ThemedView style={styles.statsRow}>
            <ThemedView style={styles.statItem}>
              <ThemedText style={styles.statNumber} fontSize={theme.fontSize24} fontWeight="bold">
                {todayScans.length}
              </ThemedText>
              <ThemedText style={styles.statLabel} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                Scans Today
              </ThemedText>
            </ThemedView>
            
            {!isPremium && (
              <ThemedView style={styles.statItem}>
                <ThemedText style={styles.statNumber} fontSize={theme.fontSize24} fontWeight="bold">
                  {dailyScansLimit - dailyScansUsed}
                </ThemedText>
                <ThemedText style={styles.statLabel} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                  Scans Left
                </ThemedText>
              </ThemedView>
            )}
          </ThemedView>

          {!isPremium && dailyScansUsed >= dailyScansLimit && (
            <ThemedView style={styles.upgradePrompt}>
              <ThemedText style={styles.upgradeText} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                Daily limit reached. Upgrade for unlimited scans!
              </ThemedText>
              <KidsButton
                title="Upgrade"
                onPress={handleUpgrade}
                style={styles.upgradeButton}
              />
            </ThemedView>
          )}
        </ThemedView>

        {/* Scan Button */}
        <KidsButton
          title="Scan a Product"
          onPress={handleScanPress}
          style={styles.scanButton}
          disabled={!isPremium && dailyScansUsed >= dailyScansLimit}
        />

        {/* Recent Scans */}
        {recentScans.length > 0 && (
          <ThemedView style={[styles.recentCard, { backgroundColor, borderColor }]}>
            <ThemedView style={styles.cardHeader}>
              <ThemedText style={styles.cardTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
                Recent Scans
              </ThemedText>
              <PressableArea onPress={handleViewAllHistory}>
                <ThemedText style={styles.viewAllText} fontSize={theme.fontSize14} color={theme.color.reactBlue}>
                  View All
                </ThemedText>
              </PressableArea>
            </ThemedView>

            {recentScans.map((scan) => (
              <PressableArea
                key={scan.id}
                style={styles.scanItem}
                onPress={() => router.push(`/(kids)/product/${scan.product?.barcode}`)}
              >
                <ThemedView style={styles.scanInfo}>
                  <ThemedText style={styles.scanName} fontSize={theme.fontSize16} fontWeight="medium">
                    {scan.product?.name || 'Unknown Product'}
                  </ThemedText>
                  <ThemedText style={styles.scanBrand} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                    {scan.product?.brand || 'No brand'}
                  </ThemedText>
                </ThemedView>
                
                {scan.score_total && (
                  <ThemedView style={[
                    styles.scoreChip,
                    { 
                      backgroundColor: getScoreColor(scan.score_total),
                    }
                  ]}>
                    <ThemedText style={styles.scoreText} fontSize={theme.fontSize14} fontWeight="bold">
                      {scan.score_total}
                    </ThemedText>
                  </ThemedView>
                )}
              </PressableArea>
            ))}
          </ThemedView>
        )}

        {/* Empty State */}
        {recentScans.length === 0 && (
          <ThemedView style={[styles.emptyState, { backgroundColor, borderColor }]}>
            <ThemedText style={styles.emptyTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
              No scans yet
            </ThemedText>
            <ThemedText style={styles.emptyText} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              Start by scanning your first product to see personalized nutrition insights for {profile?.name}.
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </ScrollView>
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
  content: {
    padding: theme.space16,
    gap: theme.space16,
  },
  welcomeSection: {
    alignItems: 'center',
    paddingVertical: theme.space16,
  },
  welcomeText: {
    textAlign: 'center',
    marginBottom: theme.space8,
  },
  subtitleText: {
    textAlign: 'center',
  },
  statsCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
  },
  cardTitle: {
    marginBottom: theme.space12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    marginBottom: theme.space4,
  },
  statLabel: {
    textAlign: 'center',
  },
  upgradePrompt: {
    marginTop: theme.space16,
    paddingTop: theme.space16,
    borderTopWidth: 1,
    borderTopColor: theme.color.border.light,
    alignItems: 'center',
    gap: theme.space8,
  },
  upgradeText: {
    textAlign: 'center',
  },
  upgradeButton: {
    paddingHorizontal: theme.space24,
  },
  scanButton: {
    marginVertical: theme.space8,
  },
  recentCard: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.space12,
  },
  viewAllText: {
    fontWeight: '600',
  },
  scanItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.space12,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.border.light,
  },
  scanInfo: {
    flex: 1,
  },
  scanName: {
    marginBottom: theme.space2,
  },
  scanBrand: {},
  scoreChip: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space4,
    borderRadius: theme.borderRadius6,
  },
  scoreText: {
    color: 'white',
  },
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
    lineHeight: 20,
  },
});
