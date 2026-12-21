import React from "react";
import { StyleSheet, ScrollView, View, Text, StatusBar, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "@/constants/theme";
import {
  LayoutGrid,
  Layers,
  Tag,
  Settings,
} from "lucide-react-native";

const items = [
  { title: "Unit", href: "/more/unit", Icon: LayoutGrid, accessibilityLabel: "Unit" },
  { title: "Categories", href: "/more/categories", Icon: Layers, accessibilityLabel: "Categories" },
  { title: "Brand", href: "/more/brand", Icon: Tag, accessibilityLabel: "Brand" },
  { title: "Settings", href: "/more/settings", Icon: Settings, accessibilityLabel: "Settings" },
];

export default function More() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>More</Text>
          <Text style={styles.subtitle}>Manage your app settings</Text>
        </View>

        <View style={styles.list}>
          {items.map((item) => {
            const ItemIcon = item.Icon;
            return (
              <Pressable
                key={item.title}
                accessibilityLabel={item.accessibilityLabel}
                onPress={() => router.push(item.href as any)}
                style={styles.item}
              >
                <View style={styles.itemContent}>
                  <View style={styles.itemIcon}>
                    <ItemIcon size={20} />
                  </View>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  list: {
    gap: 8,
  },
  item: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 12,
    overflow: "hidden",
  },
  itemContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.backgroundElement,
  },
  itemIcon: {
    width: 20,
  },
  itemTitle: {
    fontSize: 16,
    color: Colors.light.text,
    flex: 1,
  },
});
