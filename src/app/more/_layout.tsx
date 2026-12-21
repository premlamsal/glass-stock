import { Colors } from "@/constants/theme";
import { Stack } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { openAddModal } from "./unit";

const HeaderAddButton = () => (
  <MaterialCommunityIcons
    name="plus"
    size={22}
    color={Colors.light.primary}
    style={{ paddingHorizontal: 6 }}
    onPress={() => openAddModal?.()}
  />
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
