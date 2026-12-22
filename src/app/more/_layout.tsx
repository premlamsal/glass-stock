import { Colors } from "@/constants/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { useState, useRef } from "react";
import { Pressable } from "react-native";
import {
  UnitModalProvider,
  useUnitModal,
  type UnitItem,
} from "./unit";

function HeaderAddButton() {
  const modal = useUnitModal();
  return (
    <Pressable
      onPress={() => modal?.requestAdd()}
      style={{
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
}

export default function MoreLayout() {
  const [addRequest, setAddRequest] = useState(0);
  const [editRequest, setEditRequest] = useState<{
    item: UnitItem;
    token: number;
  } | null>(null);
  const editToken = useRef(0);

  const requestEdit = (item: UnitItem) => {
    editToken.current += 1;
    setEditRequest({ item, token: editToken.current });
  };

  return (
    <UnitModalProvider
      addRequest={addRequest}
      editRequest={editRequest}
      requestAdd={() => setAddRequest((n) => n + 1)}
      requestEdit={requestEdit}
    >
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
    </UnitModalProvider>
  );
}
