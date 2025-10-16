import { Stack } from 'expo-router';
import { Platform, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useThemeColor } from '../../../components/Themed';
import { theme } from '../../../theme';
import { isLiquidGlassAvailable } from 'expo-glass-effect';

export default function HomeLayout() {
  const backgroundColor = useThemeColor(theme.color.background);
  const textColor = useThemeColor(theme.color.text);
  const primaryColor = useThemeColor(theme.color.reactBlue);

  const handleSearchPress = () => {
    router.push('/(kids)/search');
  };

  const handleFavoritesPress = () => {
    router.push('/(kids)/favorites');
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
          title: 'Home',
          headerLargeTitle: Platform.OS === 'ios',
          headerRight: () => (
            <>
              <Pressable
                onPress={handleFavoritesPress}
                style={{ marginRight: 16 }}
              >
                <Ionicons 
                  name="heart-outline" 
                  size={24} 
                  color={primaryColor} 
                />
              </Pressable>
              <Pressable onPress={handleSearchPress}>
                <Ionicons 
                  name="search" 
                  size={24} 
                  color={primaryColor} 
                />
              </Pressable>
            </>
          ),
        }}
      />
    </Stack>
  );
}
