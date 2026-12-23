import { Colors } from "@/constants/theme";
import * as Haptics from "expo-haptics";
import { Pencil, Trash2 } from "lucide-react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Pressable,
  Modal as RNModal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProducts } from "@/hooks/use-product";
import { type ProductItem, type ProductStatus } from "@/db/product";

export type { ProductItem, ProductStatus };

interface ProductModalContextValue {
  addRequest: number;
  editRequest: { item: ProductItem; token: number } | null;
  requestAdd: () => void;
  requestEdit: (item: ProductItem) => void;
}

const ProductModalContext = createContext<ProductModalContextValue | null>(null);

export function useProductModal() {
  return useContext(ProductModalContext);
}

export function ProductModalProvider({
  children,
  addRequest,
  editRequest,
  requestAdd,
  requestEdit,
}: {
  children: ReactNode;
  addRequest: number;
  editRequest: { item: ProductItem; token: number } | null;
  requestAdd: () => void;
  requestEdit: (item: ProductItem) => void;
}) {
  const value = { addRequest, editRequest, requestAdd, requestEdit };
  return (
    <ProductModalContext.Provider value={value}>
      {children}
    </ProductModalContext.Provider>
  );
}

function IOSPageSheet({
  visible,
  onClose,
  height,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  height?: number | string;
  children: ReactNode;
}) {
  const { height: screenHeight } = useWindowDimensions();
  const progress = useSharedValue(0);
  const [rendered, setRendered] = useState(false);

  if (visible && !rendered) {
    setRendered(true);
  }

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, {
        duration: 320,
        easing: Easing.out(Easing.cubic),
      });
    } else if (rendered) {
      progress.value = withTiming(
        0,
        {
          duration: 220,
          easing: Easing.in(Easing.cubic),
        },
        (finished) => {
          if (finished) {
            runOnJS(setRendered)(false);
          }
        },
      );
    }
  }, [visible, rendered, progress]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * (screenHeight + 120) }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value * 0.45,
  }));

  if (!rendered) return null;

  return (
    <RNModal visible animationType="none" transparent onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.backdrop, backdropStyle]} />
      </TouchableWithoutFeedback>
      <Animated.View
        style={[styles.sheet, height != null ? { height } : null, sheetStyle]}
      >
        <View style={styles.grabberWrap}>
          <View style={styles.grabber} />
        </View>
        {children}
      </Animated.View>
    </RNModal>
  );
}

function IOSBouncyButton({
  children,
  onPress,
  accessibilityLabel,
  style,
}: {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: ViewStyle;
}) {
  const scale = useSharedValue(1);

  const pressIn = () => {
    scale.value = withSpring(0.92, { damping: 12, stiffness: 450 });
  };

  const pressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 450 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[animatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        hitSlop={12}
        accessibilityLabel={accessibilityLabel}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

function IOSPageSheetBackButton({ onPress }: { onPress: () => void }) {
  return (
    <IOSBouncyButton
      onPress={onPress}
      accessibilityLabel="Back"
      style={styles.backButton}
    >
      <MaterialCommunityIcons
        name="chevron-left"
        size={26}
        color={Colors.light.primary}
      />
    </IOSBouncyButton>
  );
}

function IOSPageSheetTickButton({ onPress }: { onPress: () => void }) {
  return (
    <IOSBouncyButton
      onPress={onPress}
      accessibilityLabel="Save"
      style={styles.tickButton}
    >
      <Text style={styles.tickButtonText}>✓</Text>
    </IOSBouncyButton>
  );
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(price);
};

function ProductRow({
  product,
  onPress,
  onEdit,
  onDelete,
}: {
  product: ProductItem;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const pressed = useSharedValue(false);
  const scale = useSharedValue(1);
  const values = useRef({ pressed, scale });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: pressed.value ? 0.85 : 1,
  }));

  const pressIn = () => {
    values.current.pressed.value = true;
    values.current.scale.value = withTiming(0.97, {
      duration: 110,
      easing: Easing.out(Easing.quad),
    });
  };

  const pressOut = () => {
    values.current.pressed.value = false;
    values.current.scale.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    });
  };

  return (
    <Animated.View style={animatedStyle}>
      <View style={styles.listItem}>
        <Pressable
          style={styles.listItemContent}
          onPress={onPress}
          onPressIn={pressIn}
          onPressOut={pressOut}
        >
          <View style={styles.listItemTexts}>
            <Text style={styles.listItemTitle}>{product.name}</Text>
            <Text style={styles.listItemPrice}>{formatPrice(product.price)}</Text>
            {product.sku ? (
              <Text style={styles.listItemSku}>{product.sku}</Text>
            ) : null}
            {product.description ? (
              <Text style={styles.listItemDescription}>{product.description}</Text>
            ) : null}
          </View>
        </Pressable>

        <View style={styles.rowActions}>
          <Pressable
            onPress={onEdit}
            onPressIn={pressIn}
            onPressOut={pressOut}
            hitSlop={12}
            accessibilityLabel={`Edit ${product.name}`}
            style={({ pressed: isPressed }) => [
              styles.iconButton,
              isPressed && styles.iconButtonPressed,
            ]}
          >
            <Pencil size={20} strokeWidth={2} color={Colors.light.textSecondary} />
          </Pressable>
          <Pressable
            onPress={onDelete}
            onPressIn={pressIn}
            onPressOut={pressOut}
            hitSlop={12}
            accessibilityLabel={`Delete ${product.name}`}
            style={({ pressed: isPressed }) => [
              styles.iconButton,
              isPressed && styles.iconButtonPressed,
            ]}
          >
            <Trash2 size={20} strokeWidth={2} color="#EF4444" />
          </Pressable>
        </View>

        <View
          style={[
            styles.statusDot,
            product.status === "active"
              ? styles.statusDotActive
              : styles.statusDotInactive,
          ]}
          accessibilityLabel={`${product.name} is ${product.status}`}
        />
      </View>
    </Animated.View>
  );
}

function ProductCard({
  product,
  onPress,
  onEdit,
  onDelete,
}: {
  product: ProductItem;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const pressed = useSharedValue(false);
  const scale = useSharedValue(1);
  const values = useRef({ pressed, scale });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: pressed.value ? 0.85 : 1,
  }));

  const pressIn = () => {
    values.current.pressed.value = true;
    values.current.scale.value = withTiming(0.97, {
      duration: 110,
      easing: Easing.out(Easing.quad),
    });
  };

  const pressOut = () => {
    values.current.pressed.value = false;
    values.current.scale.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    });
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        style={styles.card}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        hitSlop={12}
      >
        <View style={styles.cardBody}>
          <Text style={styles.cardName}>{product.name}</Text>
          <Text style={styles.cardPrice}>{formatPrice(product.price)}</Text>
          {product.sku && (
            <Text style={styles.cardSku}>{product.sku}</Text>
          )}
          {product.description && (
            <Text style={styles.cardDescription}>{product.description}</Text>
          )}
        </View>
        <View style={styles.cardActions}>
          <Pressable
            onPress={onEdit}
            hitSlop={12}
            accessibilityLabel={`Edit ${product.name}`}
            style={styles.iconButtonSmall}
          >
            <Pencil size={18} strokeWidth={2} color={Colors.light.textSecondary} />
          </Pressable>
          <Pressable
            onPress={onDelete}
            hitSlop={12}
            accessibilityLabel={`Delete ${product.name}`}
            style={styles.iconButtonSmall}
          >
            <Trash2 size={18} strokeWidth={2} color="#EF4444" />
          </Pressable>
        </View>
        <View
          style={[
            styles.statusDot,
            product.status === "active"
              ? styles.statusDotActive
              : styles.statusDotInactive,
          ]}
        />
      </Pressable>
    </Animated.View>
  );
}

export default function Product() {
  const { products, loading, addProduct, updateProduct, deleteProduct } =
    useProducts();
  const [addRequest, setAddRequest] = useState(0);
  const [editRequest, setEditRequest] = useState<{
    item: ProductItem;
    token: number;
  } | null>(null);
  const editToken = useRef(0);

  const requestEdit = (item: ProductItem) => {
    editToken.current += 1;
    setEditRequest({ item, token: editToken.current });
  };

  const [showForm, setShowForm] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [sku, setSku] = useState("");
  const [status, setStatus] = useState<ProductStatus>("active");

  const lastAddRequest = useRef(0);
  const lastEditToken = useRef(-1);
  const hasSeenRequests = useRef(false);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setPrice("");
    setSku("");
    setStatus("active");
  };

  useEffect(() => {
    if (!hasSeenRequests.current) {
      hasSeenRequests.current = true;
      lastAddRequest.current = addRequest;
      lastEditToken.current = editRequest?.token ?? -1;
      return;
    }

    if (addRequest !== lastAddRequest.current) {
      lastAddRequest.current = addRequest;
      resetForm();
      setMode("add");
      setEditingId(null);
      setShowForm(true);
    } else if (
      editRequest != null &&
      editRequest.token !== lastEditToken.current
    ) {
      lastEditToken.current = editRequest.token;
      setMode("edit");
      setEditingId(editRequest.item.id);
      setName(editRequest.item.name);
      setDescription(editRequest.item.description);
      setPrice(String(editRequest.item.price));
      setSku(editRequest.item.sku);
      setStatus(editRequest.item.status);
      setShowForm(true);
    }
  }, [addRequest, editRequest]);

  const closeForm = () => setShowForm(false);
  const closeDetails = () => setShowDetails(false);

  const openEditForm = (item: ProductItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    requestEdit(item);
  };

  const viewDetails = (item: ProductItem) => {
    setViewingId(item.id);
    setName(item.name);
    setDescription(item.description);
    setPrice(String(item.price));
    setSku(item.sku);
    setStatus(item.status);
    setShowDetails(true);
  };

  const requestDelete = (item: ProductItem) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setDeletingId(item.id);
    setShowDelete(true);
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const priceValue = parseFloat(price);
    if (Number.isNaN(priceValue) || priceValue < 0) return;
    const exists = products.some(
      (p) =>
        p.name.toLowerCase() === trimmed.toLowerCase() && p.id !== editingId,
    );
    if (exists) return;
    if (mode === "add") {
      await addProduct(
        trimmed,
        description.trim(),
        priceValue,
        sku.trim(),
        status,
      );
    } else if (editingId != null) {
      const next: ProductItem = {
        id: editingId,
        name: trimmed,
        description: description.trim(),
        price: priceValue,
        sku: sku.trim(),
        status,
      };
      await updateProduct(next);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (deletingId == null) return;
    await deleteProduct(deletingId);
    setShowDelete(false);
    setDeletingId(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const viewingProduct = products.find((p) => p.id === viewingId);

  return (
    <ProductModalProvider
      addRequest={addRequest}
      editRequest={editRequest}
      requestAdd={() => setAddRequest((n) => n + 1)}
      requestEdit={requestEdit}
    >
      <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>Products</Text>
            <Text style={styles.subtitle}>Manage your product catalog</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.viewToggle}>
              <Pressable
                onPress={() => setViewMode("list")}
                style={[
                  styles.toggleButton,
                  viewMode === "list" && styles.toggleButtonActive,
                ]}
                accessibilityLabel={viewMode === "list" ? "List view active" : "Switch to list view"}
              >
                <MaterialCommunityIcons
                  name="view-list"
                  size={20}
                  color={
                    viewMode === "list"
                      ? Colors.light.primary
                      : Colors.light.textSecondary
                  }
                />
              </Pressable>
              <Pressable
                onPress={() => setViewMode("grid")}
                style={[
                  styles.toggleButton,
                  viewMode === "grid" && styles.toggleButtonActive,
                ]}
                accessibilityLabel={viewMode === "grid" ? "Grid view active" : "Switch to grid view"}
              >
                <MaterialCommunityIcons
                  name="view-grid"
                  size={20}
                  color={
                    viewMode === "grid"
                      ? Colors.light.primary
                      : Colors.light.textSecondary
                  }
                />
              </Pressable>
            </View>
            <Pressable
              onPress={() => setAddRequest((n) => n + 1)}
              style={{ borderRadius: 20, padding: 10 }}
            >
              <MaterialCommunityIcons
                name="plus"
                size={22}
                color={Colors.light.primary}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.list}>
          {loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Loading products...</Text>
            </View>
          ) : products.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No products configured yet.</Text>
            </View>
          ) : viewMode === "list" ? (
            products.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                onPress={() => viewDetails(product)}
                onEdit={() => openEditForm(product)}
                onDelete={() => requestDelete(product)}
              />
            ))
          ) : (
            <View style={styles.grid}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPress={() => viewDetails(product)}
                  onEdit={() => openEditForm(product)}
                  onDelete={() => requestDelete(product)}
                />
              ))}
            </View>
          )}
        </View>

        <IOSPageSheet visible={showForm} onClose={closeForm} height="85%">
          <View style={styles.sheetBody}>
            <View style={styles.sheetHeader}>
              <IOSPageSheetBackButton onPress={closeForm} />
              <Text style={styles.modalTitle}>
                {mode === "add" ? "Add Product" : "Edit Product"}
              </Text>
              <IOSPageSheetTickButton onPress={handleSave} />
            </View>
            <ScrollView
              style={styles.sheetScroll}
              contentContainerStyle={styles.sheetScrollContent}
            >
              <Text style={styles.fieldLabel}>Product name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Tumbler Glass"
                placeholderTextColor={Colors.light.textSecondary}
                autoFocus
                autoCapitalize="words"
              />

              <Text style={styles.fieldLabel}>SKU</Text>
              <TextInput
                style={styles.input}
                value={sku}
                onChangeText={setSku}
                placeholder="e.g. TG-001"
                placeholderTextColor={Colors.light.textSecondary}
                autoCapitalize="characters"
              />

              <Text style={styles.fieldLabel}>Price</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                placeholder="e.g. 12.50"
                placeholderTextColor={Colors.light.textSecondary}
                keyboardType="numeric"
              />

              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. Clear drinking glass"
                placeholderTextColor={Colors.light.textSecondary}
                multiline
                numberOfLines={3}
              />

              <Text style={styles.fieldLabel}>Status</Text>
              <View style={styles.segmentedControl}>
                <Pressable
                  style={[
                    styles.segment,
                    status === "active" && styles.segmentActive,
                  ]}
                  onPress={() => setStatus("active")}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      status === "active" && styles.segmentTextActive,
                    ]}
                  >
                    Active
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.segment,
                    status === "inactive" && styles.segmentActive,
                  ]}
                  onPress={() => setStatus("inactive")}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      status === "inactive" && styles.segmentTextActive,
                    ]}
                  >
                    Inactive
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </IOSPageSheet>

        <IOSPageSheet visible={showDetails} onClose={closeDetails} height="85%">
          <View style={styles.sheetBody}>
            <View style={styles.sheetHeader}>
              <IOSPageSheetBackButton onPress={closeDetails} />
              <Text style={styles.modalTitle}>Product Details</Text>
              <View style={styles.detailActions}>
                <Pressable
                  onPress={() => {
                    closeDetails();
                    if (viewingProduct) openEditForm(viewingProduct);
                  }}
                  style={styles.iconButtonOutline}
                >
                  <MaterialCommunityIcons
                    name="pencil"
                    size={20}
                    color={Colors.light.primary}
                  />
                </Pressable>
                <Pressable
                  onPress={() => {
                    closeDetails();
                    if (viewingProduct) requestDelete(viewingProduct);
                  }}
                  style={styles.iconButtonOutline}
                >
                  <MaterialCommunityIcons
                    name="delete"
                    size={20}
                    color="#EF4444"
                  />
                </Pressable>
              </View>
            </View>
            <ScrollView
              style={styles.sheetScroll}
              contentContainerStyle={styles.sheetScrollContent}
            >
              <View style={styles.detailCard}>
                <Text style={styles.detailName}>{viewingProduct?.name ?? ""}</Text>
                <Text style={styles.detailPrice}>
                  {viewingProduct ? formatPrice(viewingProduct.price) : ""}
                </Text>
                {viewingProduct?.sku && (
                  <View style={styles.detailRow}>
                    <MaterialCommunityIcons
                      name="barcode"
                      size={16}
                      color={Colors.light.textSecondary}
                      style={styles.detailIcon}
                    />
                    <Text style={styles.detailText}>{viewingProduct.sku}</Text>
                  </View>
                )}
                {viewingProduct?.description && (
                  <View style={styles.detailRow}>
                    <MaterialCommunityIcons
                      name="text-box"
                      size={16}
                      color={Colors.light.textSecondary}
                      style={styles.detailIcon}
                    />
                    <Text style={styles.detailText}>{viewingProduct.description}</Text>
                  </View>
                )}
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={16}
                    color={
                      viewingProduct?.status === "active"
                        ? Colors.light.textSecondary
                        : Colors.light.textSecondary
                    }
                    style={styles.detailIcon}
                  />
                  <Text style={styles.detailText}>
                    {viewingProduct?.status
                      ? viewingProduct.status.charAt(0).toUpperCase() +
                        viewingProduct.status.slice(1)
                      : ""}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </IOSPageSheet>

        <IOSPageSheet visible={showDelete} onClose={() => setShowDelete(false)}>
          <View style={styles.deleteBody}>
            <Text style={styles.modalTitle}>Delete Product</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this product?
            </Text>
            <View style={styles.modalButtonRow}>
              <Pressable
                style={styles.modalCancel}
                onPress={() => setShowDelete(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalDelete, { backgroundColor: "#EF4444" }]}
                onPress={handleConfirmDelete}
              >
                <Text style={styles.modalDeleteText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </IOSPageSheet>
      </ScrollView>
    </SafeAreaView>
    </ProductModalProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  headerLeft: {
    flex: 1,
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
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  viewToggle: {
    flexDirection: "row",
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 10,
    overflow: "hidden",
    marginRight: 8,
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleButtonActive: {
    backgroundColor: Colors.light.primary,
  },
  list: {
    gap: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  listItem: {
    backgroundColor: "rgba(0, 0, 0, 0.045)",
    borderRadius: 14,
    minHeight: 72,
    overflow: "hidden",
    position: "relative",
  },
  listItemContent: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingRight: 92,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.backgroundElement,
  },
  listItemTexts: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: "600",
  },
  listItemPrice: {
    fontSize: 15,
    color: Colors.light.text,
    fontWeight: "700",
    marginTop: 2,
  },
  listItemSku: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  listItemDescription: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  statusDot: {
    position: "absolute",
    top: 10,
    right: 12,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusDotActive: {
    backgroundColor: "#34C759",
  },
  statusDotInactive: {
    backgroundColor: "#9AA0A6",
  },
  rowActions: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.06)",
  },
  iconButtonPressed: {
    opacity: 0.6,
  },
  iconButtonOutline: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.light.backgroundElement,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#000",
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 24,
  },
  grabberWrap: {
    alignItems: "center",
    paddingVertical: 6,
  },
  grabber: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.light.backgroundSelected,
  },
  sheetBody: {
    flex: 1,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  detailActions: {
    flexDirection: "row",
    gap: 8,
  },
  backButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  backButtonText: {
    fontSize: 30,
    fontWeight: "600",
    color: Colors.light.primary,
    letterSpacing: 0.2,
  },
  tickButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.light.primary,
  },
  tickButtonText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ffffff",
  },
  deleteBody: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  sheetScroll: {
    flex: 1,
  },
  sheetScrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 6,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.light.text,
    marginTop: 8,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.light.textSecondary,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: Colors.light.text,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  segmentedControl: {
    flexDirection: "row",
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: 11,
    alignItems: "center",
  },
  segmentActive: {
    backgroundColor: Colors.light.primary,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.light.textSecondary,
  },
  segmentTextActive: {
    color: "#ffffff",
  },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.light.backgroundElement,
    backgroundColor: Colors.light.background,
  },
  modalCancel: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.textSecondary,
  },
  modalDelete: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
  },
  modalDeleteText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
  },
  modalMessage: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    width: 168,
    backgroundColor: "rgba(0, 0, 0, 0.045)",
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  cardBody: {
    padding: 14,
  },
  cardName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.text,
  },
  cardPrice: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.light.primary,
    marginTop: 4,
  },
  cardSku: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  cardDescription: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  cardActions: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    gap: 6,
  },
  iconButtonSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  detailCard: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 16,
    padding: 20,
  },
  detailName: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.light.text,
  },
  detailPrice: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.light.primary,
    marginTop: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  detailIcon: {
    width: 20,
  },
  detailText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
});
