import {
    Pressable,
    StyleSheet,
    Text,
    useColorScheme,
    type ViewStyle,
} from "react-native";

const PALETTE = {
  white: "#FFFFFF",
  slate50: "#F8FAFC",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate300: "#CBD5E1",
  slate400: "#94A3B8",
  slate600: "#475569",
  slate800: "#1E293B",
  slate900: "#0F172A",
  slate950: "#060913",
  blue500: "#0A84FF",
  blue600: "#0066CC",
  blue100: "#DCEEFF",
  red500: "#FF453A",
  red100: "#FFE2E0",
} as const;

const THEMES = {
  light: {
    surface: PALETTE.white,
    textPrimary: PALETTE.slate900,
    border: PALETTE.slate200,
    primary: PALETTE.blue600,
    primaryText: PALETTE.white,
    danger: PALETTE.red500,
    dangerSoft: PALETTE.red100,
  },
  dark: {
    surface: PALETTE.slate900,
    textPrimary: PALETTE.slate50,
    border: PALETTE.slate800,
    primary: PALETTE.blue500,
    primaryText: PALETTE.white,
    danger: PALETTE.red500,
    dangerSoft: "rgba(255, 69, 58, 0.18)",
  },
} as const;

type Variant = "primary" | "secondary" | "ghost" | "danger";

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: ViewStyle;
};

export function AppButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
}: Props) {
  const isDark = useColorScheme() === "dark";
  const colors = isDark ? THEMES.dark : THEMES.light;

  const variantMap: Record<
    Variant,
    { bg: string; border: string; text: string }
  > = {
    primary: {
      bg: colors.primary,
      border: colors.primary,
      text: colors.primaryText,
    },
    secondary: {
      bg: colors.surface,
      border: colors.border,
      text: colors.textPrimary,
    },
    ghost: { bg: "transparent", border: "transparent", text: colors.primary },
    danger: {
      bg: colors.dangerSoft,
      border: colors.danger,
      text: colors.danger,
    },
  };

  const current = variantMap[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: current.bg,
          borderColor: current.border,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: current.text }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
});
