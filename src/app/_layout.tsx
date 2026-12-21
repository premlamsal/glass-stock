import { NativeTabs } from "expo-router/native-tabs";
import { Colors } from "@/constants/theme";

export default function TabLayout() {
  return (
    <NativeTabs
      iconColor={{
        default: Colors.light.textSecondary,
        selected: Colors.light.primary,
      }}
    >
      <NativeTabs.Trigger name="dashboard">
        <NativeTabs.Trigger.Label>Dashboard</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house" as any, selected: "house.fill" as any }}
          md="home"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="product">
        <NativeTabs.Trigger.Icon
          sf={{ default: "bag" as any, selected: "bag.fill" as any }}
          md="shopping_bag"
        />
        <NativeTabs.Trigger.Label>Product</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="transaction">
        <NativeTabs.Trigger.Icon
          sf={{ default: "creditcard" as any, selected: "creditcard.fill" as any }}
          md="payment"
        />
        <NativeTabs.Trigger.Label>Transaction</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon
          sf={{ default: "gear" as any, selected: "gear.fill" as any }}
          md="settings"
        />
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
