import React from "react";
import { StyleSheet, ScrollView, View, Text, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { Colors } from "@/constants/theme";

export default function Categories() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Link href="/more" style={styles.backLink}>
            <Text style={styles.backText}>← Back</Text>
          </Link>
          <Text style={styles.title}>Categories</Text>
          <Text style={styles.subtitle}>Manage product categories</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Categories</Text>
          <Text style={styles.cardText}>No categories configured yet.</Text>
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
  backLink: {
    marginBottom: 16,
  },
  backText: {
    fontSize: 15,
    color: Colors.light.primary,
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
  card: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 16,
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 8,
  },
  cardText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
});
