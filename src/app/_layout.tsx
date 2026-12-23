import { Colors } from "@/constants/theme";
import { NativeTabs } from "expo-router/native-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { UnitsProvider } from "@/hooks/use-units";
import { CategoriesProvider } from "@/hooks/use-categories";
import { BrandsProvider } from "@/hooks/use-brand";
import { ProductsProvider } from "@/hooks/use-product";

export default function TabLayout() {
  return (
    <SafeAreaProvider>
      <UnitsProvider>
        <CategoriesProvider>
          <BrandsProvider>
            <ProductsProvider>
            <NativeTabs
        iconColor={{
          default: Colors.light.textSecondary,
          selected: Colors.light.primary,
        }}
      >
        <NativeTabs.Trigger name="dashboard">
          <NativeTabs.Trigger.Label>Dashboard</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{
              default: "square.grid.2x2" as any,
              selected: "square.grid.2x2.fill" as any,
            }}
            md="dashboard"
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
            sf={{
              default: "creditcard" as any,
              selected: "creditcard.fill" as any,
            }}
            md="payment"
          />
          <NativeTabs.Trigger.Label>Transaction</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="more">
          <NativeTabs.Trigger.Icon
            sf={{ default: "ellipsis" as any, selected: "ellipsis" as any }}
            md="more_vert"
          />
          <NativeTabs.Trigger.Label>More</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
          </ProductsProvider>
          </BrandsProvider>
        </CategoriesProvider>
      </UnitsProvider>
    </SafeAreaProvider>
  );
}
