import "../../global.css";
import { Stack } from "expo-router";
import { View, Text, Pressable } from "react-native";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="camera"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
