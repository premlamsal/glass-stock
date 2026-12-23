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
import {
  CategoryModalProvider,
  useCategoryModal,
  type CategoryItem,
} from "./categories";
import {
  BrandModalProvider,
  useBrandModal,
  type BrandItem,
} from "./brand";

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

function HeaderCategoryAddButton() {
  const modal = useCategoryModal();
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

function HeaderBrandAddButton() {
  const modal = useBrandModal();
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

  const [categoryAddRequest, setCategoryAddRequest] = useState(0);
  const [categoryEditRequest, setCategoryEditRequest] = useState<{
    item: CategoryItem;
    token: number;
  } | null>(null);
  const categoryEditToken = useRef(0);

  const [brandAddRequest, setBrandAddRequest] = useState(0);
  const [brandEditRequest, setBrandEditRequest] = useState<{
    item: BrandItem;
    token: number;
  } | null>(null);
  const brandEditToken = useRef(0);

  const requestEdit = (item: UnitItem) => {
    editToken.current += 1;
    setEditRequest({ item, token: editToken.current });
  };

  const requestCategoryEdit = (item: CategoryItem) => {
    categoryEditToken.current += 1;
    setCategoryEditRequest({ item, token: categoryEditToken.current });
  };

  const requestBrandEdit = (item: BrandItem) => {
    brandEditToken.current += 1;
    setBrandEditRequest({ item, token: brandEditToken.current });
  };

  return (
    <UnitModalProvider
      addRequest={addRequest}
      editRequest={editRequest}
      requestAdd={() => setAddRequest((n) => n + 1)}
      requestEdit={requestEdit}
    >
      <CategoryModalProvider
        addRequest={categoryAddRequest}
        editRequest={categoryEditRequest}
        requestAdd={() => setCategoryAddRequest((n) => n + 1)}
        requestEdit={requestCategoryEdit}
      >
        <BrandModalProvider
          addRequest={brandAddRequest}
          editRequest={brandEditRequest}
          requestAdd={() => setBrandAddRequest((n) => n + 1)}
          requestEdit={requestBrandEdit}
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
            <Stack.Screen
              name="categories"
              options={{
                title: "Categories",
                headerRight: () => <HeaderCategoryAddButton />,
              }}
            />
            <Stack.Screen
              name="brand"
              options={{
                title: "Brand",
                headerRight: () => <HeaderBrandAddButton />,
              }}
            />
            <Stack.Screen name="settings" options={{ title: "Settings" }} />
          </Stack>
        </BrandModalProvider>
      </CategoryModalProvider>
    </UnitModalProvider>
  );
}
