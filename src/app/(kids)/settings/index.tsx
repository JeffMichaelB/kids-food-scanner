import React, { useEffect } from 'react';
import { StyleSheet, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { PressableArea } from '../../../components/PressableArea';
import { theme } from '../../../theme';
import { useChildProfileStore } from '../../../store/childProfileStore';
import { usePremiumStore } from '../../../store/premiumStore';
import { supabase } from '../../../utils/api/supabaseClient';

export default function SettingsScreen() {
  const { profile, loadProfile } = useChildProfileStore();
  const { isPremium, dailyScansUsed, dailyScansLimit, loadEntitlements } = usePremiumStore();
  
  const backgroundColor = useThemeColor(theme.color.backgroundSecondary);
  const borderColor = useThemeColor(theme.color.border);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  useEffect(() => {
    loadProfile();
    loadEntitlements();
  }, []);

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await supabase.auth.signOut();
            router.replace('/(kids)/onboarding/name');
          },
        },
      ]
    );
  };

  const handleUpgradeToPremium = () => {
    // TODO: Implement RevenueCat premium upgrade
    Alert.alert('Coming Soon', 'Premium upgrade will be available soon!');
  };

  const handleEditProfile = () => {
    // TODO: Navigate to profile edit screen
    Alert.alert('Coming Soon', 'Profile editing will be available soon!');
  };

  const handlePreferences = () => {
    if (!isPremium) {
      Alert.alert(
        'Premium Feature',
        'Dietary preferences and alerts are available with premium subscription.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: handleUpgradeToPremium },
        ]
      );
      return;
    }
    
    // TODO: Navigate to preferences screen
    Alert.alert('Coming Soon', 'Preferences will be available soon!');
  };

  const handleAbout = () => {
    Alert.alert(
      'About Kids Food Scanner',
      'Version 1.0.0\n\nHelping parents make informed food choices for their children with personalized nutrition insights and safety recommendations.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        {/* Profile Section */}
        <ThemedView style={[styles.section, { backgroundColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            Profile
          </ThemedText>
          
          {profile && (
            <ThemedView style={styles.profileInfo}>
              <ThemedText style={styles.childName} fontSize={theme.fontSize16} fontWeight="medium">
                {profile.name}
              </ThemedText>
              <ThemedText style={styles.ageBand} fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                Age: {getAgeBandLabel(profile.child_age_band_key)}
              </ThemedText>
            </ThemedView>
          )}
          
          <KidsButton
            title="Edit Profile"
            onPress={handleEditProfile}
            style={styles.sectionButton}
          />
        </ThemedView>

        {/* Premium Section */}
        <ThemedView style={[styles.section, { backgroundColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            {isPremium ? 'Premium Active' : 'Upgrade to Premium'}
          </ThemedText>
          
          {isPremium ? (
            <ThemedView style={styles.premiumActive}>
              <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                ✨ You have unlimited scans and full access to all features!
              </ThemedText>
            </ThemedView>
          ) : (
            <ThemedView style={styles.premiumInfo}>
              <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                Daily scans used: {dailyScansUsed} / {dailyScansLimit}
              </ThemedText>
              <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
                Upgrade for unlimited scans, full expert summaries, and more!
              </ThemedText>
              
              <KidsButton
                title="Upgrade to Premium"
                onPress={handleUpgradeToPremium}
                style={styles.upgradeButton}
              />
            </ThemedView>
          )}
        </ThemedView>

        {/* Preferences Section */}
        <ThemedView style={[styles.section, { backgroundColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            Preferences
          </ThemedText>
          
          <PressableArea style={styles.settingItem} onPress={handlePreferences}>
            <ThemedText fontSize={theme.fontSize16}>
              Dietary Restrictions & Alerts
            </ThemedText>
            <ThemedText fontSize={theme.fontSize14} color={theme.color.textSecondary}>
              {isPremium ? 'Manage preferences' : 'Premium feature'}
            </ThemedText>
          </PressableArea>
        </ThemedView>

        {/* App Section */}
        <ThemedView style={[styles.section, { backgroundColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle} fontSize={theme.fontSize18} fontWeight="semiBold">
            App
          </ThemedText>
          
          <PressableArea style={styles.settingItem} onPress={handleAbout}>
            <ThemedText fontSize={theme.fontSize16}>About</ThemedText>
          </PressableArea>
          
          <PressableArea style={styles.settingItem} onPress={handleSignOut}>
            <ThemedText fontSize={theme.fontSize16} color={{ light: '#D32F2F', dark: '#F44336' }}>
              Sign Out
            </ThemedText>
          </PressableArea>
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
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
    flex: 1,
  },
  content: {
    padding: theme.space16,
    gap: theme.space16,
  },
  section: {
    borderWidth: 1,
    borderRadius: theme.borderRadius12,
    padding: theme.space16,
  },
  sectionTitle: {
    marginBottom: theme.space12,
  },
  profileInfo: {
    marginBottom: theme.space16,
  },
  childName: {
    marginBottom: theme.space4,
  },
  ageBand: {},
  sectionButton: {
    marginTop: theme.space8,
  },
  premiumActive: {
    padding: theme.space12,
    backgroundColor: '#E8F5E8',
    borderRadius: theme.borderRadius6,
  },
  premiumInfo: {
    gap: theme.space8,
  },
  upgradeButton: {
    marginTop: theme.space8,
  },
  settingItem: {
    paddingVertical: theme.space12,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.border.light,
  },
});
