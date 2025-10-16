import { Stack } from 'expo-router';
import { useThemeColor } from '../../../components/Themed';
import { theme } from '../../../theme';

export default function OnboardingLayout() {
  const backgroundColor = useThemeColor(theme.color.background);
  const textColor = useThemeColor(theme.color.text);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: backgroundColor,
        },
        headerTintColor: textColor,
        headerBackTitle: '',
      }}
    >
      <Stack.Screen
        name="name"
        options={{
          title: 'Welcome',
          headerLeft: () => null, // Disable back button on first screen
        }}
      />
      <Stack.Screen
        name="age-band"
        options={{
          title: 'Child Age',
        }}
      />
      <Stack.Screen
        name="signup"
        options={{
          title: 'Create Account',
        }}
      />
    </Stack>
  );
}
