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
import { useCategories } from "@/hooks/use-categories";
import { type CategoryItem, type CategoryStatus } from "@/db/categories";

export type { CategoryItem, CategoryStatus };

interface CategoryModalContextValue {
  addRequest: number;
  editRequest: { item: CategoryItem; token: number } | null;
  requestAdd: () => void;
  requestEdit: (item: CategoryItem) => void;
}

const CategoryModalContext = createContext<CategoryModalContextValue | null>(null);

export function useCategoryModal() {
  return useContext(CategoryModalContext);
}

export function CategoryModalProvider({
  children,
  addRequest,
  editRequest,
  requestAdd,
  requestEdit,
}: {
  children: ReactNode;
  addRequest: number;
  editRequest: { item: CategoryItem; token: number } | null;
  requestAdd: () => void;
  requestEdit: (item: CategoryItem) => void;
}) {
  const value = { addRequest, editRequest, requestAdd, requestEdit };
  return (
    <CategoryModalContext.Provider value={value}>
      {children}
    </CategoryModalContext.Provider>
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
      <Text style={styles.backButtonText}>‹</Text>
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

function CategoryRow({
  category,
  onPress,
  onEdit,
  onDelete,
}: {
  category: CategoryItem;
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
            <Text style={styles.listItemTitle}>{category.name}</Text>
            {category.description ? (
              <Text style={styles.listItemDescription}>{category.description}</Text>
            ) : null}
          </View>
        </Pressable>

        <View style={styles.rowActions}>
          <Pressable
            onPress={onEdit}
            onPressIn={pressIn}
            onPressOut={pressOut}
            hitSlop={12}
            accessibilityLabel={`Edit ${category.name}`}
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
            accessibilityLabel={`Delete ${category.name}`}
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
            category.status === "active"
              ? styles.statusDotActive
              : styles.statusDotInactive,
          ]}
          accessibilityLabel={`${category.name} is ${category.status}`}
        />
      </View>
    </Animated.View>
  );
}

export default function Categories() {
  const { categories, loading, addCategory, updateCategory, deleteCategory } =
    useCategories();
  const [showForm, setShowForm] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<CategoryStatus>("active");

  const modal = useCategoryModal();
  const addRequest = modal?.addRequest ?? 0;
  const editRequest = modal?.editRequest;

  const lastAddRequest = useRef(0);
  const lastEditToken = useRef(-1);
  const hasSeenRequests = useRef(false);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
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
      setStatus(editRequest.item.status);
      setShowForm(true);
    }
  }, [addRequest, editRequest]);

  const closeForm = () => setShowForm(false);

  const openEditForm = (item: CategoryItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (modal) {
      modal.requestEdit(item);
      return;
    }
    setMode("edit");
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description);
    setStatus(item.status);
    setShowForm(true);
  };

  const requestDelete = (item: CategoryItem) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setDeletingId(item.id);
    setShowDelete(true);
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const exists = categories.some(
      (c) =>
        c.name.toLowerCase() === trimmed.toLowerCase() && c.id !== editingId,
    );
    if (exists) return;
    if (mode === "add") {
      await addCategory(trimmed, description.trim(), status);
    } else if (editingId != null) {
      const next: CategoryItem = {
        id: editingId,
        name: trimmed,
        description: description.trim(),
        status,
      };
      await updateCategory(next);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (deletingId == null) return;
    await deleteCategory(deletingId);
    setShowDelete(false);
    setDeletingId(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Categories</Text>
          <Text style={styles.subtitle}>Manage product categories</Text>
          <Pressable
            onPress={() => modal?.requestAdd()}
            style={{ borderRadius: 20, padding: 10 }}
          >
            <MaterialCommunityIcons
              name="plus"
              size={22}
              color={Colors.light.primary}
            />
          </Pressable>
        </View>

        <View style={styles.list}>
          {loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Loading categories...</Text>
            </View>
          ) : categories.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No categories configured yet.</Text>
            </View>
          ) : (
            categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                onPress={() => openEditForm(category)}
                onEdit={() => openEditForm(category)}
                onDelete={() => requestDelete(category)}
              />
            ))
          )}
        </View>

        <IOSPageSheet visible={showForm} onClose={closeForm} height="85%">
          <View style={styles.sheetBody}>
            <View style={styles.sheetHeader}>
              <IOSPageSheetBackButton onPress={closeForm} />
              <Text style={styles.modalTitle}>
                {mode === "add" ? "Add Category" : "Edit Category"}
              </Text>
              <IOSPageSheetTickButton onPress={handleSave} />
            </View>
            <ScrollView
              style={styles.sheetScroll}
              contentContainerStyle={styles.sheetScrollContent}
            >
              <Text style={styles.fieldLabel}>Category name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Drinkware, Glassware"
                placeholderTextColor={Colors.light.textSecondary}
                autoFocus
                autoCapitalize="words"
              />

              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. Glasses and cups"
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

        <IOSPageSheet visible={showDelete} onClose={() => setShowDelete(false)}>
          <View style={styles.deleteBody}>
            <Text style={styles.modalTitle}>Delete Category</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this category?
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
    marginBottom: 16,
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
  listItem: {
    backgroundColor: "rgba(0, 0, 0, 0.045)",
    borderRadius: 14,
    minHeight: 68,
    overflow: "hidden",
    position: "relative",
  },
  listItemContent: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 18,
    paddingHorizontal: 16,
    paddingRight: 88,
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
  listItemDescription: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  statusDot: {
    position: "absolute",
    top: 9,
    right: 11,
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
});
