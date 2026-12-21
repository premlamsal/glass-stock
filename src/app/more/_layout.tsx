import { Colors } from "@/constants/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { Pressable } from "react-native";
import { openAddModal } from "./unit";
const HeaderAddButton = () => (
  <Pressable
    onPress={() => openAddModal?.()}
    style={{
      // backgroundColor: Colors.light.text,
      borderRadius: 20,
      padding: 10,
    }}
  >
    <MaterialCommunityIcons
      name="plus"
      size={22}
      color={Colors.light.primary}
    />
  </Pressable>
);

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
          headerRight: () => <HeaderAddButton />,
        }}
      />
      <Stack.Screen name="categories" options={{ title: "Categories" }} />
      <Stack.Screen name="brand" options={{ title: "Brand" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
    </Stack>
  );
}
