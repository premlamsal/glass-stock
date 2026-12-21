import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  StatusBar,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "@/constants/theme";

const { width } = Dimensions.get("window");
const cardWidth = width - 32 - 12;

const gridItems = [
  {
    title: "Products",
    icon: "▢",
    subtitle: "Manage your inventory",
    color: Colors.light.primary,
  },
  {
    title: "Transaction",
    icon: "▤",
    subtitle: "View all transactions",
    color: Colors.light.textSecondary,
  },
  {
    title: "Low Stock",
    icon: "⚠",
    subtitle: "Items needing restock",
    color: "#EF4444",
  },
];

export default function Dashboard() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.welcome}>Welcome back</Text>
          <Text style={styles.subtitle}>Track your products and transactions below.</Text>
        </View>

        <View style={styles.sectionWrap}>
          <Text style={styles.sectionTitle}>Overview</Text>
        </View>

        <View style={styles.grid}>
          {gridItems.map((item) => (
            <Pressable key={item.title} style={styles.card} onPress={() => {}}>
              <View style={[styles.cardIconWrap, { backgroundColor: item.color }]}>
                <Text style={[styles.cardIcon, { color: "#ffffff" }]}>{item.icon}</Text>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.actions}>
          <Text style={styles.sectionTitle}>Quick actions</Text>
          <View style={styles.buttonRow}>
            <Pressable style={styles.button} onPress={() => {}}>
              <Text style={styles.buttonText}>Add Product</Text>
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
  sectionWrap: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.text,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  card: {
    width: cardWidth / 2,
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 16,
    padding: 16,
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  cardIcon: {
    fontSize: 22,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  actions: {
    marginBottom: 24,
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
