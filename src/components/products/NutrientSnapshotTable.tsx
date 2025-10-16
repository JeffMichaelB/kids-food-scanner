import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView, ThemedText, useThemeColor } from '../Themed';
import { theme } from '../../theme';
import type { ProductDetail, NutrientSnapshot } from '../../types/products';

interface NutrientSnapshotTableProps {
  product: ProductDetail;
  ageBand: string;
}

export function NutrientSnapshotTable({ product, ageBand }: NutrientSnapshotTableProps) {
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  
  const nutrients = generateNutrientSnapshot(product, ageBand);
  
  if (nutrients.length === 0) return null;

  return (
    <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
      <ThemedText style={styles.title} fontSize={theme.fontSize18} fontWeight="semiBold">
        Nutrient Snapshot (for Age {getAgeBandLabel(ageBand)})
      </ThemedText>
      
      <ThemedView style={styles.table}>
        {/* Header */}
        <ThemedView style={[styles.row, styles.headerRow, { borderBottomColor: borderColor }]}>
          <ThemedText style={[styles.cell, styles.headerCell]} fontSize={theme.fontSize14} fontWeight="semiBold">
            Nutrient
          </ThemedText>
          <ThemedText style={[styles.cell, styles.headerCell]} fontSize={theme.fontSize14} fontWeight="semiBold">
            Amount/Serving
          </ThemedText>
          <ThemedText style={[styles.cell, styles.headerCell]} fontSize={theme.fontSize14} fontWeight="semiBold">
            % of Daily Goal/Limit
          </ThemedText>
          <ThemedText style={[styles.cell, styles.headerCell]} fontSize={theme.fontSize14} fontWeight="semiBold">
            Verdict
          </ThemedText>
        </ThemedView>
        
        {/* Data Rows */}
        {nutrients.map((nutrient, index) => (
          <ThemedView 
            key={nutrient.nutrient} 
            style={[
              styles.row, 
              index < nutrients.length - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 }
            ]}
          >
            <ThemedText style={styles.cell} fontSize={theme.fontSize14} fontWeight="medium">
              {nutrient.nutrient}
            </ThemedText>
            <ThemedText style={styles.cell} fontSize={theme.fontSize14}>
              {nutrient.amount_per_serving}
            </ThemedText>
            <ThemedText style={styles.cell} fontSize={theme.fontSize14}>
              {nutrient.percent_daily_limit ? `${nutrient.percent_daily_limit}%` : 
               nutrient.percent_rda_goal ? `${nutrient.percent_rda_goal}%` : 'N/A'}
            </ThemedText>
            <ThemedView style={styles.cell}>
              <VerdictChip verdict={nutrient.verdict} />
            </ThemedView>
          </ThemedView>
        ))}
      </ThemedView>
    </ThemedView>
  );
}

function VerdictChip({ verdict }: { verdict: NutrientSnapshot['verdict'] }) {
  const { color, label } = getVerdictStyle(verdict);
  
  return (
    <ThemedView style={[styles.verdictChip, { backgroundColor: color }]}>
      <ThemedText style={styles.verdictText} fontSize={theme.fontSize12} fontWeight="medium">
        {label}
      </ThemedText>
    </ThemedView>
  );
}

function generateNutrientSnapshot(product: ProductDetail, ageBand: string): NutrientSnapshot[] {
  const nutrients: NutrientSnapshot[] = [];
  const nutrition = product.nutrition_per_100;
  const metrics = product.age_band_metrics;
  
  if (!nutrition) return nutrients;

  // Added Sugar
  if (nutrition.added_sugars_g !== undefined && metrics?.sugar_limit_pct !== undefined) {
    nutrients.push({
      nutrient: 'Added Sugar',
      amount_per_serving: `${nutrition.added_sugars_g}g`,
      percent_daily_limit: Math.round(metrics.sugar_limit_pct),
      verdict: metrics.sugar_limit_pct > 50 ? 'high' : metrics.sugar_limit_pct > 25 ? 'moderate' : 'low',
    });
  }

  // Sodium
  if (nutrition.sodium_mg !== undefined && metrics?.sodium_limit_pct !== undefined) {
    nutrients.push({
      nutrient: 'Sodium',
      amount_per_serving: `${nutrition.sodium_mg}mg`,
      percent_daily_limit: Math.round(metrics.sodium_limit_pct),
      verdict: metrics.sodium_limit_pct > 50 ? 'high' : metrics.sodium_limit_pct > 25 ? 'moderate' : 'low',
    });
  }

  // Protein
  if (nutrition.proteins_g !== undefined) {
    const proteinPct = metrics?.positives?.fiber_pct || 0;
    nutrients.push({
      nutrient: 'Protein',
      amount_per_serving: `${nutrition.proteins_g}g`,
      percent_rda_goal: Math.round(proteinPct),
      verdict: proteinPct > 20 ? 'excellent' : proteinPct > 10 ? 'moderate' : 'low',
    });
  }

  // Calcium
  if (nutrition.calcium_mg !== undefined && metrics?.positives?.calcium_pct !== undefined) {
    nutrients.push({
      nutrient: 'Calcium',
      amount_per_serving: `${nutrition.calcium_mg}mg`,
      percent_rda_goal: Math.round(metrics.positives.calcium_pct),
      verdict: metrics.positives.calcium_pct > 20 ? 'excellent' : metrics.positives.calcium_pct > 10 ? 'moderate' : 'low',
    });
  }

  // Vitamin D
  if (nutrition.vitamin_d_iu !== undefined && metrics?.positives?.vitamin_d_pct !== undefined) {
    nutrients.push({
      nutrient: 'Vitamin D',
      amount_per_serving: `${nutrition.vitamin_d_iu}IU`,
      percent_rda_goal: Math.round(metrics.positives.vitamin_d_pct),
      verdict: metrics.positives.vitamin_d_pct > 20 ? 'excellent' : metrics.positives.vitamin_d_pct > 10 ? 'moderate' : 'low',
    });
  }

  // Iron
  if (nutrition.iron_mg !== undefined && metrics?.positives?.iron_pct !== undefined) {
    nutrients.push({
      nutrient: 'Iron',
      amount_per_serving: `${nutrition.iron_mg}mg`,
      percent_rda_goal: Math.round(metrics.positives.iron_pct),
      verdict: metrics.positives.iron_pct > 20 ? 'excellent' : metrics.positives.iron_pct > 10 ? 'moderate' : 'low',
    });
  }

  return nutrients;
}

function getVerdictStyle(verdict: NutrientSnapshot['verdict']): { color: string; label: string } {
  switch (verdict) {
    case 'excellent': return { color: '#E8F5E8', label: 'Excellent' };
    case 'high': return { color: '#FFEBEE', label: 'High' };
    case 'moderate': return { color: '#FFF3E0', label: 'Moderate' };
    case 'low': return { color: '#F5F5F5', label: 'Low' };
    default: return { color: '#F5F5F5', label: 'N/A' };
  }
}

function getAgeBandLabel(ageBand: string): string {
  const labels: Record<string, string> = {
    '0-6m': '0-6 months',
    '6-12m': '6-12 months',
    '1-2y': '1-2 years',
    '3-4y': '3-4 years',
    '5-8y': '5-8 years',
  };
  return labels[ageBand] || ageBand;
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space16,
  },
  title: {
    marginBottom: theme.space16,
  },
  table: {
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: theme.space8,
  },
  headerRow: {
    borderBottomWidth: 2,
    paddingBottom: theme.space12,
    marginBottom: theme.space8,
  },
  cell: {
    flex: 1,
    paddingHorizontal: theme.space4,
  },
  headerCell: {},
  verdictChip: {
    paddingHorizontal: theme.space8,
    paddingVertical: theme.space2,
    borderRadius: theme.borderRadius6,
    alignSelf: 'flex-start',
  },
  verdictText: {
    color: '#333',
  },
});
