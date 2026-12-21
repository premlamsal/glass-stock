import React from "react";
import { StyleSheet, ScrollView, View, Text, Pressable, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "@/constants/theme";

export default function Dashboard() {
  const [productCount, setProductCount] = React.useState(0);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.welcome}>Welcome back</Text>
          <Text style={styles.subtitle}>Track your products and transactions below.</Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard title="Products" value={productCount} icon="📦" />
          <StatCard title="Transactions" value={0} icon="💳" />
          <StatCard title="Low Stock" value={0} icon="⚠️" />
        </View>

        <View style={styles.actions}>
          <Text style={styles.sectionTitle}>Quick actions</Text>
          <View style={styles.buttonRow}>
            <Pressable
              style={[styles.button, { borderColor: Colors.light.primary }]}
              onPress={() => setProductCount((c) => c + 1)}
            >
              <Text style={[styles.buttonText, { color: Colors.light.primary }]}>
                Add Product
              </Text>
            </Pressable>
            <Pressable style={styles.button} onPress={() => {}}>
              <Text style={styles.buttonText}>View Transactions</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.actions}>
          <Text style={styles.sectionTitle}>Recent activity</Text>
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No recent activity yet.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
    </View>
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
    marginBottom: 24,
  },
  welcome: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.light.primary,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  actions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.light.textSecondary,
    backgroundColor: Colors.light.background,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.light.text,
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
});
