import React, { useState } from 'react';
import { StyleSheet, ScrollView, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { PressableArea } from '../../../components/PressableArea';
import { theme } from '../../../theme';
import type { AgeBand } from '../../../types/products';

const AGE_BANDS = [
  { key: '0-6m' as AgeBand, label: 'Newborn (0-6 months)', description: 'Exclusively breastmilk/formula phase' },
  { key: '6-12m' as AgeBand, label: 'Infant (6-12 months)', description: 'Beginning solids, high iron needs' },
  { key: '1-2y' as AgeBand, label: 'Toddler (1-2 years)', description: 'Diet developing, strict limits on sugar/sodium' },
  { key: '3-4y' as AgeBand, label: 'Preschooler (3-4 years)', description: 'More autonomy, snacking habits emerging' },
  { key: '5-8y' as AgeBand, label: 'Early School Age (5-8 years)', description: 'More varied food choices, school meals' },
];

export default function AgeBandScreen() {
  const params = useLocalSearchParams<{ name: string }>();
  const [selectedAgeBand, setSelectedAgeBand] = useState<AgeBand | null>(null);
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  const handleContinue = () => {
    if (!selectedAgeBand) {
      Alert.alert('Age Required', 'Please select your child\'s age group to continue.');
      return;
    }

    router.push({
      pathname: '/(kids)/onboarding/signup',
      params: { 
        name: params.name,
        ageBand: selectedAgeBand,
      },
    });
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText style={styles.title} fontSize={theme.fontSize28} fontWeight="bold">
          How old is {params.name}?
        </ThemedText>
        
        <ThemedText style={styles.subtitle} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
          This helps us provide age-appropriate nutrition guidance and safety recommendations.
        </ThemedText>

        <ScrollView style={styles.optionsContainer} showsVerticalScrollIndicator={false}>
          {AGE_BANDS.map((band) => (
            <PressableArea
              key={band.key}
              onPress={() => setSelectedAgeBand(band.key)}
              style={[
                styles.option,
                {
                  backgroundColor: backgroundColor,
                  borderColor: selectedAgeBand === band.key ? primaryColor : borderColor,
                  borderWidth: selectedAgeBand === band.key ? 2 : 1,
                },
              ]}
            >
              <ThemedText style={styles.optionTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
                {band.label}
              </ThemedText>
              <ThemedText style={styles.optionDescription} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                {band.description}
              </ThemedText>
            </PressableArea>
          ))}
        </ScrollView>
      </ThemedView>

      <ThemedView style={styles.footer}>
        <KidsButton
          title="Continue"
          onPress={handleContinue}
          disabled={!selectedAgeBand}
        />
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.space24,
  },
  content: {
    flex: 1,
  },
  title: {
    textAlign: 'center',
    marginBottom: theme.space16,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: theme.space24,
    lineHeight: 24,
  },
  optionsContainer: {
    flex: 1,
  },
  option: {
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    marginBottom: theme.space12,
  },
  optionTitle: {
    marginBottom: theme.space4,
  },
  optionDescription: {
    lineHeight: 20,
  },
  footer: {
    paddingTop: theme.space16,
    paddingBottom: theme.space24,
  },
});
