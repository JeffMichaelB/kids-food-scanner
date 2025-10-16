import React, { useState } from 'react';
import { StyleSheet, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { theme } from '../../../theme';

export default function NameScreen() {
  const [name, setName] = useState('');
  const textColor = useThemeColor(theme.color.text);
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);

  const handleContinue = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter your child\'s name to continue.');
      return;
    }

    // Store name temporarily (will be saved to profile later)
    router.push({
      pathname: '/(kids)/onboarding/age-band',
      params: { name: name.trim() },
    });
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText style={styles.title} fontSize={theme.fontSize28} fontWeight="bold">
          What's your child's name?
        </ThemedText>
        
        <ThemedText style={styles.subtitle} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
          We'll use this to personalize the experience and provide age-appropriate guidance.
        </ThemedText>

        <TextInput
          style={[
            styles.input,
            {
              color: textColor,
              backgroundColor: backgroundColor,
              borderColor: borderColor,
            },
          ]}
          value={name}
          onChangeText={setName}
          placeholder="Enter your child's name"
          placeholderTextColor={useThemeColor(theme.color.textSecondary)}
          autoFocus
          returnKeyType="next"
          onSubmitEditing={handleContinue}
        />
      </ThemedView>

      <ThemedView style={styles.footer}>
        <KidsButton
          title="Continue"
          onPress={handleContinue}
          disabled={!name.trim()}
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
    justifyContent: 'center',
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
  input: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    fontSize: theme.fontSize18,
    fontFamily: theme.fontFamily,
  },
  footer: {
    paddingBottom: theme.space24,
  },
});
