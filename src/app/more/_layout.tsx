import { Colors } from "@/constants/theme";
import { Stack } from "expo-router";
import { Pressable, Text } from "react-native";
import { openAddModal } from "./unit";

export default function MoreLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ headerShown: false, title: "More" }}
      />
      <Stack.Screen
        name="unit"
        options={{
          title: "Units",
          headerRight: () => (
            <Pressable style={{ padding: 10 }} onPress={() => openAddModal?.()}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  color: Colors.light.primary,
                }}
              >
                Add
              </Text>
            </Pressable>
          ),
        }}
      />
      <Stack.Screen name="categories" options={{ title: "Categories" }} />
      <Stack.Screen name="brand" options={{ title: "Brand" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
    </Stack>
  );
}
