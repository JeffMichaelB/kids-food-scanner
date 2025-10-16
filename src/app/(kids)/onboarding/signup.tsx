import React, { useState } from 'react';
import { StyleSheet, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { theme } from '../../../theme';
import { supabase } from '../../../utils/api/supabaseClient';
import { useChildProfileStore } from '../../../store/childProfileStore';
import type { AgeBand } from '../../../types/products';

export default function SignupScreen() {
  const params = useLocalSearchParams<{ name: string; ageBand: AgeBand }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { createProfile } = useChildProfileStore();
  
  const textColor = useThemeColor(theme.color.text);
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);

  const validateForm = () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email address.');
      return false;
    }
    
    if (!email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return false;
    }
    
    if (password.length < 6) {
      Alert.alert('Password Too Short', 'Password must be at least 6 characters long.');
      return false;
    }
    
    if (password !== confirmPassword) {
      Alert.alert('Passwords Don\'t Match', 'Please make sure both passwords are the same.');
      return false;
    }
    
    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // Sign up with Supabase
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
      });

      if (error) throw error;

      if (data.user) {
        // Create user profile
        await createProfile(params.name, params.ageBand);
        
        // Navigate to main app
        router.replace('/(kids)/home');
      } else {
        Alert.alert(
          'Check Your Email',
          'Please check your email for a verification link before signing in.'
        );
      }
    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert(
        'Signup Failed',
        error instanceof Error ? error.message : 'Failed to create account. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    // TODO: Implement Google Sign-In
    Alert.alert('Coming Soon', 'Google Sign-In will be available soon!');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ThemedView style={styles.content}>
        <ThemedText style={styles.title} fontSize={theme.fontSize28} fontWeight="bold">
          Create Your Account
        </ThemedText>
        
        <ThemedText style={styles.subtitle} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
          Almost done! Create an account to save {params.name}'s nutrition data and track progress.
        </ThemedText>

        <ThemedView style={styles.form}>
          <TextInput
            style={[
              styles.input,
              {
                color: textColor,
                backgroundColor: backgroundColor,
                borderColor: borderColor,
              },
            ]}
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor={useThemeColor(theme.color.textSecondary)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />

          <TextInput
            style={[
              styles.input,
              {
                color: textColor,
                backgroundColor: backgroundColor,
                borderColor: borderColor,
              },
            ]}
            value={password}
            onChangeText={setPassword}
            placeholder="Password (min 6 characters)"
            placeholderTextColor={useThemeColor(theme.color.textSecondary)}
            secureTextEntry
            returnKeyType="next"
          />

          <TextInput
            style={[
              styles.input,
              {
                color: textColor,
                backgroundColor: backgroundColor,
                borderColor: borderColor,
              },
            ]}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm password"
            placeholderTextColor={useThemeColor(theme.color.textSecondary)}
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleSignUp}
          />
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.footer}>
        <KidsButton
          title={isLoading ? "Creating Account..." : "Create Account"}
          onPress={handleSignUp}
          disabled={isLoading || !email.trim() || !password || !confirmPassword}
        />
        
        <KidsButton
          title="Sign up with Google"
          onPress={handleGoogleSignUp}
          style={styles.googleKidsButton}
          disabled={isLoading}
        />
      </ThemedView>
    </KeyboardAvoidingView>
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
  form: {
    gap: theme.space16,
  },
  input: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
    fontSize: theme.fontSize16,
    fontFamily: theme.fontFamily,
  },
  footer: {
    paddingBottom: theme.space24,
    gap: theme.space12,
  },
  googleKidsButton: {
    marginTop: theme.space8,
  },
});
