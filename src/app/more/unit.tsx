import { Colors } from "@/constants/theme";
import { AppButton } from "@/components/ui/app-button";
import { Pencil, Trash2 } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import {
  Modal as RNModal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from "react-native";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export type UnitStatus = "active" | "inactive";

export interface UnitItem {
  id: string;
  name: string;
  description: string;
  status: UnitStatus;
}

const DEFAULT_UNITS: UnitItem[] = [
  { id: "u1", name: "pcs", description: "Pieces / count", status: "active" },
  { id: "u2", name: "kg", description: "Kilograms", status: "active" },
  { id: "u3", name: "g", description: "Grams", status: "active" },
  { id: "u4", name: "ml", description: "Milliliters", status: "active" },
  { id: "u5", name: "l", description: "Liters", status: "active" },
  { id: "u6", name: "box", description: "Box", status: "active" },
  { id: "u7", name: "pack", description: "Pack", status: "active" },
];

interface UnitModalContextValue {
  addRequest: number;
  editRequest: { item: UnitItem; token: number } | null;
  requestAdd: () => void;
  requestEdit: (item: UnitItem) => void;
}

const UnitModalContext = createContext<UnitModalContextValue | null>(null);

export function useUnitModal() {
  return useContext(UnitModalContext);
}

export function UnitModalProvider({
  children,
  addRequest,
  editRequest,
  requestAdd,
  requestEdit,
}: {
  children: ReactNode;
  addRequest: number;
  editRequest: { item: UnitItem; token: number } | null;
  requestAdd: () => void;
  requestEdit: (item: UnitItem) => void;
}) {
  const value = { addRequest, editRequest, requestAdd, requestEdit };
  return (
    <UnitModalContext.Provider value={value}>{children}</UnitModalContext.Provider>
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
      progress.value = withTiming(0, {
        duration: 220,
        easing: Easing.in(Easing.cubic),
      }, (finished) => {
        if (finished) {
          runOnJS(setRendered)(false);
        }
      });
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
        style={[
          styles.sheet,
          height != null ? { height } : null,
          sheetStyle,
        ]}
      >
        <View style={styles.grabberWrap}>
          <View style={styles.grabber} />
        </View>
        {children}
      </Animated.View>
    </RNModal>
  );
}

function UnitRow({
  unit,
  onPress,
  onEdit,
  onDelete,
  onLongPress,
}: {
  unit: UnitItem;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onLongPress: (unit: UnitItem, x: number, y: number) => void;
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
          onLongPress={(e) =>
            onLongPress(
              unit,
              e.nativeEvent.locationX,
              e.nativeEvent.locationY,
            )
          }
          onPressIn={pressIn}
          onPressOut={pressOut}
        >
          <View style={styles.listItemTexts}>
            <Text style={styles.listItemTitle}>{unit.name}</Text>
            {unit.description ? (
              <Text style={styles.listItemDescription}>{unit.description}</Text>
            ) : null}
          </View>
        </Pressable>

        <View style={styles.rowActions}>
          <Pressable
            onPress={onEdit}
            onPressIn={pressIn}
            onPressOut={pressOut}
            hitSlop={12}
            accessibilityLabel={`Edit ${unit.name}`}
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
            accessibilityLabel={`Delete ${unit.name}`}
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
            unit.status === "active"
              ? styles.statusDotActive
              : styles.statusDotInactive,
          ]}
          accessibilityLabel={`${unit.name} is ${unit.status}`}
        />
      </View>
    </Animated.View>
  );
}

export default function Unit() {
  const [units, setUnits] = useState<UnitItem[]>(DEFAULT_UNITS);
  const [showForm, setShowForm] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<UnitStatus>("active");
  const [actionMenuItem, setActionMenuItem] = useState<UnitItem | null>(null);
  const [actionMenuPosition, setActionMenuPosition] = useState({ x: 0, y: 0 });

  const modal = useUnitModal();
  const [lastAddRequest, setLastAddRequest] = useState(0);
  const [lastEditToken, setLastEditToken] = useState(-1);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setStatus("active");
  };

  if (modal) {
    if (modal.addRequest !== lastAddRequest) {
      setLastAddRequest(modal.addRequest);
      resetForm();
      setMode("add");
      setEditingId(null);
      setShowForm(true);
    } else if (
      modal.editRequest != null &&
      modal.editRequest.token !== lastEditToken
    ) {
      setLastEditToken(modal.editRequest.token);
      setMode("edit");
      setEditingId(modal.editRequest.item.id);
      setName(modal.editRequest.item.name);
      setDescription(modal.editRequest.item.description);
      setStatus(modal.editRequest.item.status);
      setShowForm(true);
    }
  }

  const closeForm = () => setShowForm(false);

  const openEditForm = (item: UnitItem) => {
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

  const requestDelete = (item: UnitItem) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setDeletingId(item.id);
    setShowDelete(true);
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const exists = units.some(
      (u) => u.name.toLowerCase() === trimmed.toLowerCase() && u.id !== editingId,
    );
    if (exists) return;
    const next: UnitItem = {
      id: editingId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      name: trimmed,
      description: description.trim(),
      status,
    };
    if (mode === "add") {
      setUnits([...units, next]);
    } else if (editingId != null) {
      setUnits(units.map((u) => (u.id === editingId ? next : u)));
    }
    closeForm();
  };

  const handleLongPress = (item: UnitItem, x: number, y: number) => {
    setActionMenuItem(item);
    setActionMenuPosition({ x, y });
  };

  const handleEdit = () => {
    const item = actionMenuItem;
    if (!item) return;
    setActionMenuItem(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    modal?.requestEdit(item);
  };

  const handleDeleteConfirm = () => {
    const item = actionMenuItem;
    if (!item) return;
    setActionMenuItem(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setDeletingId(item.id);
    setShowDelete(true);
  };

  const handleConfirmDelete = () => {
    if (deletingId == null) return;
    setUnits(units.filter((u) => u.id !== deletingId));
    setShowDelete(false);
    setDeletingId(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <View style={styles.list}>
            {units.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No units configured yet.</Text>
              </View>
            ) : (
              units.map((unit) => (
                <UnitRow
                  key={unit.id}
                  unit={unit}
                  onPress={() => openEditForm(unit)}
                  onEdit={() => openEditForm(unit)}
                  onDelete={() => requestDelete(unit)}
                  onLongPress={handleLongPress}
                />
              ))
            )}
          </View>
        </View>

        {actionMenuItem != null && (
          <TouchableWithoutFeedback onPress={() => setActionMenuItem(null)}>
            <View style={styles.overlay}>
              <View
                style={[
                  styles.actionMenu,
                  { left: actionMenuPosition.x, top: actionMenuPosition.y },
                ]}
              >
                <Pressable style={styles.actionMenuItem} onPress={handleEdit}>
                  <Text style={styles.actionMenuText}>Edit</Text>
                </Pressable>
                <Pressable
                  style={styles.actionMenuItem}
                  onPress={handleDeleteConfirm}
                >
                  <Text style={styles.actionMenuDeleteText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        )}

        <IOSPageSheet visible={showForm} onClose={closeForm} height="85%">
          <View style={styles.sheetBody}>
            <View style={styles.sheetHeader}>
              <Text style={styles.modalTitle}>
                {mode === "add" ? "Add Unit" : "Edit Unit"}
              </Text>
              <AppButton title="✓" onPress={handleSave} variant="ghost" />
            </View>
            <ScrollView
              style={styles.sheetScroll}
              contentContainerStyle={styles.sheetScrollContent}
            >
              <Text style={styles.fieldLabel}>Unit name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. pcs, kg, ml"
                placeholderTextColor={Colors.light.textSecondary}
                autoFocus
                autoCapitalize="characters"
              />

              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. Pieces / count"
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
            <Text style={styles.modalTitle}>Delete Unit</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this unit?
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
  section: {
    marginBottom: 20,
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
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 200,
  },
  actionMenu: {
    position: "absolute",
    backgroundColor: Colors.light.background,
    borderWidth: 1 / 3,
    borderColor: Colors.light.backgroundElement,
    borderRadius: 12,
    width: 140,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 210,
  },
  actionMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1 / 3,
    borderBottomColor: Colors.light.backgroundElement,
  },
  actionMenuText: {
    fontSize: 16,
    color: Colors.light.text,
  },
  actionMenuDeleteText: {
    fontSize: 16,
    color: "#EF4444",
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
  modalSave: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
  },
  modalSaveText: {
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
});
