import { Stack } from 'expo-router';
import { Platform, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useThemeColor } from '../../../components/Themed';
import { theme } from '../../../theme';
import { isLiquidGlassAvailable } from 'expo-glass-effect';

export default function HistoryLayout() {
  const backgroundColor = useThemeColor(theme.color.background);
  const textColor = useThemeColor(theme.color.text);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  const handleInsightsPress = () => {
    router.push('/(kids)/insights');
  };

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: isLiquidGlassAvailable()
            ? "transparent"
            : backgroundColor,
        },
        headerTintColor: textColor,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'History',
          headerLargeTitle: Platform.OS === 'ios',
          headerRight: () => (
            <Pressable onPress={handleInsightsPress}>
              <Ionicons 
                name="analytics-outline" 
                size={24} 
                color={primaryColor} 
              />
            </Pressable>
          ),
        }}
      />
    </Stack>
  );
}
