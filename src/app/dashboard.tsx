import { useRouter } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import {
  ArrowRight,
  Bell,
  Boxes,
  DollarSign,
  Package,
  Plus,
  Scan,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  TriangleExclamationPoint,
} from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

function alpha(hex: string, amount: number) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${amount})`;
}

function getColors(isDark: boolean) {
  return {
    bg: isDark ? "#0B1020" : "#F3F5FA",
    card: isDark ? "#151C2E" : "#FFFFFF",
    cardMuted: isDark ? "#1B2438" : "#F8FAFD",
    text: isDark ? "#F1F5F9" : "#0F172A",
    muted: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(15, 23, 42, 0.06)",
    track: isDark ? "rgba(148, 163, 184, 0.2)" : "rgba(15, 23, 42, 0.08)",
    indigo: isDark ? "#818CF8" : "#4F46E5",
    pink: isDark ? "#F472B6" : "#DB2777",
    amber: isDark ? "#FBBF24" : "#D97706",
    green: isDark ? "#34D399" : "#059669",
    blue: isDark ? "#38BDF8" : "#0284C7",
  };
}

const quickActions: {
  title: string;
  subtitle: string;
  Icon: LucideIcon;
  color: string;
  href: "/product" | "/transaction" | "/more/categories";
}[] = [
  {
    title: "Add Product",
    subtitle: "New item",
    Icon: Plus,
    color: "#6366F1",
    href: "/product",
  },
  {
    title: "New Sale",
    subtitle: "Record transaction",
    Icon: ShoppingCart,
    color: "#DB2777",
    href: "/transaction",
  },
  {
    title: "Scan Item",
    subtitle: "Quick lookup",
    Icon: Scan,
    color: "#D97706",
    href: "/product",
  },
  {
    title: "Categories",
    subtitle: "Organize stock",
    Icon: Boxes,
    color: "#0D9488",
    href: "/more/categories",
  },
];

const week = [
  { day: "M", value: 420 },
  { day: "T", value: 680, today: true },
  { day: "W", value: 540 },
  { day: "T", value: 920 },
  { day: "F", value: 1180 },
  { day: "S", value: 1420 },
  { day: "S", value: 980 },
];

const categories = [
  { name: "Drinkware", value: 64, color: "#6366F1" },
  { name: "Glassware", value: 27, color: "#DB2777" },
  { name: "Accessories", value: 9, color: "#D97706" },
];

const lowStock = [
  { name: "Glass Jars 500ml", left: 6, threshold: 12, color: "#D97706" },
  { name: "Tumblers 32oz", left: 11, threshold: 20, color: "#DB2777" },
  { name: "Carafes 1L", left: 14, threshold: 18, color: "#6366F1" },
];

const activity = [
  {
    title: "New order received",
    subtitle: "12 tumblers · Rs 4,800",
    time: "2m ago",
    Icon: ShoppingBag,
    color: "#059669",
  },
  {
    title: "Stock updated",
    subtitle: "Carafes restocked by 24",
    time: "18m ago",
    Icon: Package,
    color: "#4F46E5",
  },
  {
    title: "Low stock alert",
    subtitle: "Glass Jars 500ml · 6 left",
    time: "1h ago",
    Icon: TriangleExclamationPoint,
    color: "#D97706",
  },
  {
    title: "Payment received",
    subtitle: "Rs 2,400 · Order #1042",
    time: "3h ago",
    Icon: DollarSign,
    color: "#059669",
  },
];

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  textColor: string;
  mutedColor: string;
};

function SectionHeader({
  title,
  subtitle,
  action,
  onAction,
  textColor,
  mutedColor,
}: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderText}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.sectionSubtitle, { color: mutedColor }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Pressable
          onPress={onAction}
          hitSlop={8}
          style={styles.actionLink}
          accessibilityLabel={action}
        >
          <Text style={[styles.actionLinkText, { color: textColor }]}>
            {action}
          </Text>
          <ArrowRight size={14} color={textColor} strokeWidth={2.4} />
        </Pressable>
      ) : null}
    </View>
  );
}

type HeroStatProps = {
  value: string;
  label: string;
  delta: string;
  deltaColor: string;
  valueSize?: number;
};

function HeroStat({
  value,
  label,
  delta,
  deltaColor,
  valueSize = 18,
}: HeroStatProps) {
  return (
    <View style={styles.heroStat}>
      <Text style={[styles.heroStatValue, { fontSize: valueSize }]}>
        {value}
      </Text>
      <Text style={styles.heroStatLabel}>{label}</Text>
      <Text style={[styles.heroStatDelta, { color: deltaColor }]}>{delta}</Text>
    </View>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const isDark = useColorScheme() === "dark";
  const { width } = useWindowDimensions();
  const c = getColors(isDark);
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const date = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const actionCardWidth = (width - 32 - 12) / 2;
  const compact = width < 380;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={[styles.screen, { backgroundColor: c.bg }]}>
          <View style={styles.bgDecor} pointerEvents="none">
            <View
              style={[
                styles.blob,
                {
                  backgroundColor: isDark
                    ? "rgba(99, 102, 241, 0.22)"
                    : "rgba(99, 102, 241, 0.16)",
                  top: -110,
                  right: -90,
                  width: 260,
                  height: 260,
                },
              ]}
            />
            <View
              style={[
                styles.blob,
                {
                  backgroundColor: "rgba(219, 39, 119, 0.14)",
                  top: 240,
                  left: -120,
                  width: 230,
                  height: 230,
                },
              ]}
            />
            <View
              style={[
                styles.blob,
                {
                  backgroundColor: isDark
                    ? "rgba(14, 165, 233, 0.18)"
                    : "rgba(14, 165, 233, 0.13)",
                  bottom: 160,
                  right: -110,
                  width: 260,
                  height: 260,
                },
              ]}
            />
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={[styles.overline, { color: c.muted }]}>
                  {date}
                </Text>
                <Text style={[styles.userName, { color: c.text }]}>
                  {greeting}, Prem
                </Text>
              </View>
              <View style={styles.headerActions}>
                <Pressable
                  onPress={() => router.push("/more/settings")}
                  style={[
                    styles.iconButton,
                    { backgroundColor: c.card, borderColor: c.border },
                  ]}
                  accessibilityLabel="Notifications"
                  hitSlop={8}
                >
                  <Bell size={19} color={c.muted} strokeWidth={2.2} />
                  <View style={styles.notificationDot} />
                </Pressable>
                <Pressable
                  onPress={() => router.push("/more/settings")}
                  style={styles.avatar}
                  accessibilityLabel="Open profile"
                >
                  <Text style={styles.avatarText}>PL</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.hero}>
              <View
                style={[
                  styles.heroGlow,
                  {
                    backgroundColor: isDark
                      ? "rgba(236, 72, 153, 0.4)"
                      : "rgba(236, 72, 153, 0.5)",
                    top: -80,
                    right: -70,
                    width: 230,
                    height: 230,
                  },
                ]}
              />
              <View
                style={[
                  styles.heroGlow,
                  {
                    backgroundColor: isDark
                      ? "rgba(14, 165, 233, 0.28)"
                      : "rgba(14, 165, 233, 0.38)",
                    bottom: -110,
                    left: -90,
                    width: 250,
                    height: 250,
                  },
                ]}
              />

              <View style={styles.heroContent}>
                <View style={styles.badgeRow}>
                  <View style={styles.badge}>
                    <Sparkles size={13} color="#C4B5FD" strokeWidth={2.4} />
                    <Text style={styles.badgeText}>
                      {compact ? "Overview" : "Stock overview"}
                    </Text>
                  </View>
                  <View style={styles.livePill}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>
                      {compact ? "Live" : "Updated just now"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.heroTitle}>Stock looks good</Text>
                <Text style={styles.heroSubtitle}>
                  Here is your inventory snapshot for today.
                </Text>

                <View style={styles.heroDivider} />

                <View style={styles.heroStats}>
                  <HeroStat
                    value="Rs 1,240"
                    label="Today's sales"
                    delta="+12.5%"
                    deltaColor="#6EE7B7"
                    valueSize={compact ? 17 : 18}
                  />
                  {!compact && <View style={styles.heroDividerLine} />}
                  <HeroStat
                    value="248"
                    label="Products"
                    delta="+12 this week"
                    deltaColor="#93C5FD"
                    valueSize={compact ? 17 : 18}
                  />
                  {!compact && <View style={styles.heroDividerLine} />}
                  <HeroStat
                    value="6"
                    label="Low stock"
                    delta="2 urgent"
                    deltaColor="#FCD34D"
                    valueSize={compact ? 17 : 18}
                  />
                </View>

                <View style={styles.heroFooter}>
                  <View>
                    <Text style={styles.heroFooterLabel}>Inventory value</Text>
                    <Text style={styles.heroFooterValue}>Rs 18,420</Text>
                  </View>
                  <View style={styles.healthWrap}>
                    <View style={styles.healthRow}>
                      <Text style={styles.heroFooterLabel}>Stock health</Text>
                      <Text style={styles.heroFooterValue}>92%</Text>
                    </View>
                    <View style={styles.healthTrack}>
                      <View style={styles.healthFill} />
                    </View>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.sectionGap}>
              <Text style={[styles.sectionTitle, { color: c.text }]}>
                Quick actions
              </Text>
              <Text style={[styles.sectionSubtitle, { color: c.muted }]}>
                Create and manage your stock fast
              </Text>
            </View>

            <View style={styles.actionGrid}>
              {quickActions.map((item) => {
                const Icon = item.Icon;
                return (
                  <Pressable
                    key={item.title}
                    onPress={() => router.push(item.href)}
                    style={({ pressed }) => [
                      styles.actionCard,
                      {
                        width: actionCardWidth,
                        backgroundColor: c.card,
                        borderColor: c.border,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.actionIcon,
                        { backgroundColor: alpha(item.color, 0.14) },
                      ]}
                    >
                      <Icon size={20} color={item.color} strokeWidth={2.3} />
                    </View>
                    <Text style={[styles.actionTitle, { color: c.text }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.actionSubtitle, { color: c.muted }]}>
                      {item.subtitle}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <View style={styles.cardHeaderRow}>
                <View>
                  <Text style={[styles.cardTitle, { color: c.text }]}>
                    This week
                  </Text>
                  <Text style={[styles.cardSubtitle, { color: c.muted }]}>
                    Sales overview
                  </Text>
                </View>
                <View
                  style={[
                    styles.totalChip,
                    { backgroundColor: alpha(c.indigo, 0.1) },
                  ]}
                >
                  <Text style={[styles.totalChipLabel, { color: c.muted }]}>
                    Total
                  </Text>
                  <Text style={[styles.totalChipValue, { color: c.text }]}>
                    Rs 8,420
                  </Text>
                </View>
              </View>

              <View style={styles.chart}>
                {week.map((day) => (
                  <View key={`${day.day}-${day.value}`} style={styles.chartCol}>
                    <View style={styles.barArea}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: `${Math.round((day.value / 1600) * 100)}%`,
                            backgroundColor: day.today
                              ? c.indigo
                              : isDark
                                ? "rgba(129, 140, 248, 0.3)"
                                : "rgba(99, 102, 241, 0.22)",
                          },
                        ]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.chartLabel,
                        { color: day.today ? c.text : c.muted },
                        day.today && styles.chartLabelToday,
                      ]}
                    >
                      {day.day}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={[styles.divider, { backgroundColor: c.border }]} />

              <Text style={[styles.cardTitle, { color: c.text }]}>
                Top categories
              </Text>
              <View style={styles.categories}>
                {categories.map((category) => (
                  <View key={category.name}>
                    <View style={styles.categoryRow}>
                      <Text style={[styles.categoryName, { color: c.text }]}>
                        {category.name}
                      </Text>
                      <Text style={[styles.categoryValue, { color: c.muted }]}>
                        {category.value}%
                      </Text>
                    </View>
                    <View style={[styles.track, styles.categoryTrack]}>
                      <View
                        style={[
                          styles.fill,
                          {
                            width: `${category.value}%`,
                            backgroundColor: category.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View
              style={[
                styles.lowStockCard,
                {
                  backgroundColor: isDark
                    ? "rgba(251, 191, 36, 0.1)"
                    : "rgba(254, 243, 199, 0.9)",
                  borderColor: isDark
                    ? "rgba(251, 191, 36, 0.28)"
                    : "rgba(217, 119, 6, 0.25)",
                },
              ]}
            >
              <View style={styles.lowStockHeader}>
                <View
                  style={[
                    styles.lowStockIcon,
                    { backgroundColor: alpha(c.amber, 0.18) },
                  ]}
                >
                  <TriangleExclamationPoint
                    size={20}
                    color={c.amber}
                    strokeWidth={2.4}
                  />
                </View>
                <View style={styles.lowStockText}>
                  <Text style={[styles.cardTitle, { color: c.text }]}>
                    Restock needed
                  </Text>
                  <Text style={[styles.cardSubtitle, { color: c.muted }]}>
                    3 items are below their threshold
                  </Text>
                </View>
                <View style={styles.lowBadge}>
                  <Text style={styles.lowBadgeText}>3</Text>
                </View>
              </View>

              <View style={styles.lowStockList}>
                {lowStock.map((item) => (
                  <View key={item.name}>
                    <View style={styles.lowRow}>
                      <View
                        style={[styles.lowDot, { backgroundColor: item.color }]}
                      />
                      <Text style={[styles.lowName, { color: c.text }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.lowLeft, { color: c.muted }]}>
                        {item.left} left
                      </Text>
                    </View>
                    <View style={[styles.track, styles.lowTrack]}>
                      <View
                        style={[
                          styles.fill,
                          {
                            width: `${Math.min(
                              100,
                              (item.left / item.threshold) * 100,
                            )}%`,
                            backgroundColor: item.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>

              <View
                style={[
                  styles.lowFooter,
                  {
                    borderTopColor: isDark
                      ? "rgba(251, 191, 36, 0.22)"
                      : "rgba(180, 83, 9, 0.16)",
                  },
                ]}
              >
                <Text style={[styles.lowFootnote, { color: c.muted }]}>
                  Reorder when stock hits the threshold.
                </Text>
                <Pressable
                  onPress={() => router.push("/product")}
                  style={styles.restockButton}
                  accessibilityLabel="Restock items"
                >
                  <Text style={styles.restockText}>Restock</Text>
                  <ArrowRight size={14} color="#FFFFFF" strokeWidth={2.6} />
                </Pressable>
              </View>
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <SectionHeader
                title="Recent activity"
                subtitle="What is happening with your stock"
                action="View all"
                onAction={() => router.push("/transaction")}
                textColor={c.text}
                mutedColor={c.muted}
              />
              <View style={styles.activityList}>
                {activity.map((item, index) => {
                  const Icon = item.Icon;
                  return (
                    <View
                      key={item.title}
                      style={[
                        styles.activityRow,
                        index < activity.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: c.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.activityIcon,
                          { backgroundColor: alpha(item.color, 0.14) },
                        ]}
                      >
                        <Icon size={18} color={item.color} strokeWidth={2.3} />
                      </View>
                      <View style={styles.activityText}>
                        <Text style={[styles.activityTitle, { color: c.text }]}>
                          {item.title}
                        </Text>
                        <Text
                          style={[styles.activitySubtitle, { color: c.muted }]}
                        >
                          {item.subtitle}
                        </Text>
                      </View>
                      <Text style={[styles.activityTime, { color: c.muted }]}>
                        {item.time}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            <Text style={[styles.footer, { color: c.muted }]}>
              Glass Stock · Updated just now
            </Text>
          </ScrollView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  bgDecor: {
    ...StyleSheet.absoluteFill,
  },
  blob: {
    position: "absolute",
    borderRadius: 999,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  headerText: {
    flex: 1,
  },
  overline: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  userName: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginLeft: 12,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#EF4444",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4F46E5",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  hero: {
    borderRadius: 28,
    padding: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.16)",
    backgroundColor: "#4338CA",
  },
  heroGlow: {
    position: "absolute",
    borderRadius: 999,
  },
  heroContent: {
    zIndex: 1,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: "#E0E7FF",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(6, 78, 59, 0.4)",
    borderWidth: 1,
    borderColor: "rgba(167, 243, 208, 0.25)",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#6EE7B7",
  },
  liveText: {
    color: "#D1FAE5",
    fontSize: 10,
    fontWeight: "600",
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginTop: 16,
  },
  heroSubtitle: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 4,
  },
  heroDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    marginTop: 16,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "stretch",
    marginTop: 14,
  },
  heroStat: {
    flex: 1,
    alignItems: "center",
  },
  heroStatValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  heroStatLabel: {
    color: "rgba(255, 255, 255, 0.72)",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  heroStatDelta: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
  },
  heroDividerLine: {
    width: 1,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    marginHorizontal: 10,
  },
  heroFooter: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.18)",
  },
  heroFooterLabel: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 11,
    fontWeight: "600",
  },
  heroFooterValue: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 2,
  },
  healthWrap: {
    width: 132,
  },
  healthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  healthTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    marginTop: 6,
    overflow: "hidden",
  },
  healthFill: {
    height: 6,
    width: "92%",
    borderRadius: 999,
    backgroundColor: "#A7F3D0",
  },
  sectionGap: {
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionHeaderText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  actionLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
  },
  actionLinkText: {
    fontSize: 13,
    fontWeight: "700",
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 22,
  },
  actionCard: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(15, 23, 42, 0.06)",
  },
  pressed: {
    opacity: 0.75,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  actionSubtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  card: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 22,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  cardSubtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  totalChip: {
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  totalChipLabel: {
    fontSize: 10,
    fontWeight: "700",
  },
  totalChipValue: {
    fontSize: 14,
    fontWeight: "800",
    marginTop: 1,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 20,
    height: 166,
  },
  chartCol: {
    flex: 1,
    height: "100%",
    alignItems: "center",
  },
  barArea: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  bar: {
    width: "72%",
    borderRadius: 999,
    minHeight: 6,
  },
  chartLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 8,
  },
  chartLabelToday: {
    fontWeight: "800",
  },
  divider: {
    height: 1,
    marginVertical: 18,
  },
  categories: {
    gap: 14,
  },
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryName: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  categoryValue: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  track: {
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
  },
  categoryTrack: {
    marginTop: 6,
  },
  fill: {
    height: 6,
    borderRadius: 999,
  },
  lowStockCard: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 22,
    borderWidth: 1,
  },
  lowStockHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  lowStockIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  lowStockText: {
    flex: 1,
  },
  lowBadge: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  lowBadgeText: {
    color: "#B45309",
    fontSize: 13,
    fontWeight: "800",
  },
  lowStockList: {
    marginTop: 16,
    gap: 14,
  },
  lowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lowDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  lowName: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "600",
  },
  lowLeft: {
    fontSize: 12,
    fontWeight: "700",
  },
  lowTrack: {
    marginTop: 7,
  },
  lowFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  lowFootnote: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  restockButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#B45309",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  restockText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  activityList: {
    marginTop: 6,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  activityText: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  activitySubtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  activityTime: {
    fontSize: 11,
    fontWeight: "600",
  },
  footer: {
    textAlign: "center",
    fontSize: 12,
    marginTop: 4,
    paddingBottom: 8,
  },
});
