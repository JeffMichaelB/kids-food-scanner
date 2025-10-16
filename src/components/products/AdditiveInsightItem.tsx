import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { KidsIconButton } from '../KidsIconButton';
import { theme } from '../../theme';
import type { AdditiveInsight } from '../../types/products';

interface AdditiveInsightItemProps {
  insight: AdditiveInsight;
}

export function AdditiveInsightItem({ insight }: AdditiveInsightItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  
  const getRiskColor = (tier: number): string => {
    switch (tier) {
      case 1: return '#4CAF50'; // Green - Low risk
      case 2: return '#FF9800'; // Orange - Medium risk  
      case 3: return '#F44336'; // Red - High risk
      default: return '#9E9E9E'; // Gray - Unknown
    }
  };

  const getRiskLabel = (tier: number): string => {
    switch (tier) {
      case 1: return 'Low Risk';
      case 2: return 'Medium Risk';
      case 3: return 'High Risk';
      default: return 'Unknown Risk';
    }
  };

  const riskColor = getRiskColor(insight.risk_tier);
  const riskLabel = getRiskLabel(insight.risk_tier);

  return (
    <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
      <TouchableOpacity 
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <ThemedView style={styles.headerContent}>
          <ThemedView style={styles.titleRow}>
            <ThemedText style={styles.additiveName} fontSize={theme.fontSize14} fontWeight="medium">
              {insight.name}
            </ThemedText>
            <ThemedView style={[styles.riskBadge, { backgroundColor: riskColor }]}>
              <ThemedText style={styles.riskText} fontSize={theme.fontSize10}>
                {riskLabel}
              </ThemedText>
            </ThemedView>
          </ThemedView>
          
          <ThemedText style={styles.additiveCode} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
            {insight.code} • {insight.class}
          </ThemedText>
          
          {insight.adi_percentage !== undefined && (
            <ThemedText style={styles.adiInfo} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
              {insight.adi_percentage.toFixed(1)}% of acceptable daily intake
            </ThemedText>
          )}
        </ThemedView>
        
        <KidsIconButton
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          onPress={() => setIsExpanded(!isExpanded)}
        />
      </TouchableOpacity>

      {isExpanded && (
        <ThemedView style={styles.expandedContent}>
          {insight.evidence_summary && (
            <ThemedView style={styles.evidenceSection}>
              <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize12} fontWeight="medium">
                What we know:
              </ThemedText>
              <ThemedText style={styles.evidenceText} fontSize={theme.fontSize12}>
                {insight.evidence_summary}
              </ThemedText>
              
              {insight.evidence_strength && (
              <ThemedText style={styles.evidenceStrength} fontSize={theme.fontSize10} color={theme.color.textSecondary}>
                  Evidence strength: {insight.evidence_strength}
                </ThemedText>
              )}
            </ThemedView>
          )}

          {insight.sensitivity_flag && (
            <ThemedView style={styles.sensitivityWarning}>
              <ThemedText style={styles.warningText} fontSize={theme.fontSize12}>
                ⚠️ May cause sensitivity in some children
              </ThemedText>
            </ThemedView>
          )}

          {insight.adi_mg_per_kg_per_day && (
            <ThemedView style={styles.adiSection}>
              <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize12} fontWeight="medium">
                Safety limit:
              </ThemedText>
              <ThemedText style={styles.adiDetail} fontSize={theme.fontSize12} color={theme.color.textSecondary}>
                {insight.adi_mg_per_kg_per_day} mg per kg body weight per day
              </ThemedText>
            </ThemedView>
          )}

          {insight.sources && insight.sources.length > 0 && (
            <ThemedView style={styles.sourcesSection}>
              <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize12} fontWeight="medium">
                Sources:
              </ThemedText>
              {insight.sources.slice(0, 2).map((source, index) => (
                <ThemedText key={index} style={styles.sourceText} fontSize={theme.fontSize10} color={theme.color.textSecondary}>
                  • {source.replace('https://', '').replace('http://', '')}
                </ThemedText>
              ))}
            </ThemedView>
          )}
        </ThemedView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    marginBottom: theme.space12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.space16,
  },
  headerContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.space4,
  },
  additiveName: {},
  riskBadge: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space2,
    borderRadius: theme.borderRadius4,
  },
  riskText: {
    color: 'white',
    fontWeight: '600',
  },
  additiveCode: {
    marginBottom: theme.space2,
  },
  adiInfo: {},
  expandedContent: {
    padding: theme.space16,
    paddingTop: 0,
    gap: theme.space12,
  },
  evidenceSection: {},
  sectionTitle: {
    marginBottom: theme.space4,
  },
  evidenceText: {
    lineHeight: 16,
    marginBottom: theme.space4,
  },
  evidenceStrength: {
    fontStyle: 'italic',
  },
  sensitivityWarning: {
    backgroundColor: '#FFF3E0',
    padding: theme.space8,
    borderRadius: theme.borderRadius6,
  },
  warningText: {
    color: '#E65100',
  },
  adiSection: {},
  adiDetail: {},
  sourcesSection: {},
  sourceText: {
    marginBottom: theme.space2,
  },
});
