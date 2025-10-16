import { Image } from "expo-image";
import { StyleSheet } from "react-native";

import { KidsButton } from "./KidsButton";
import { ThemedText, ThemedView, useThemeColor } from "./Themed";

import { theme } from "@/theme";

export function NotFound({ message, onRefetch }: { message: string; onRefetch?: () => void }) {
  const iconColor = useThemeColor({
    light: theme.colorGrey,
    dark: theme.colorWhite,
  });
  return (
    <ThemedView style={styles.container} color={theme.color.background}>
      <ThemedText
        fontWeight="bold"
        fontSize={theme.fontSize24}
        style={styles.heading}
      >
        {message}
      </ThemedText>
      <Image
        tintColor={iconColor}
        source={require("@/assets/images/not-found.svg")}
        style={styles.image}
      />

      {onRefetch && (
        <KidsButton title="Refetch" onPress={onRefetch} />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: theme.space24,
  },
  heading: {
    marginBottom: theme.space24,
  },
  image: {
    height: 100,
    marginBottom: theme.space24 * 2,
    width: 100,
  },
});
