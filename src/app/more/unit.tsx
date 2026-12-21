import React, { useState } from "react";
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  StatusBar,
  TextInput,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "@/constants/theme";

const DEFAULT_UNITS = ["pcs", "kg", "g", "ml", "l", "box", "pack"];

export default function Unit() {
  const router = useRouter();
  const [units, setUnits] = useState<string[]>(DEFAULT_UNITS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);
  const [actionMenuIndex, setActionMenuIndex] = useState<number | null>(null);
  const [actionMenuPosition, setActionMenuPosition] = useState({ x: 0, y: 0 });

  const handleAdd = () => {
    setInputValue("");
    setShowAddModal(true);
  };

  const handleSaveAdd = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || units.includes(trimmed)) {
      setShowAddModal(false);
      return;
    }
    setUnits([...units, trimmed]);
    setInputValue("");
    setShowAddModal(false);
  };

  const handleLongPress = (index: number, x: number, y: number) => {
    setActionMenuIndex(index);
    setActionMenuPosition({ x, y });
  };

  const handleEdit = () => {
    const idx = actionMenuIndex;
    if (idx == null) return;
    setInputValue(units[idx]);
    setEditingIndex(idx);
    setShowEditModal(true);
    setActionMenuIndex(null);
  };

  const handleSaveEdit = () => {
    const trimmed = inputValue.trim();
    const idx = editingIndex;
    if (idx == null || !trimmed || units.includes(trimmed)) {
      setShowEditModal(false);
      setEditingIndex(null);
      return;
    }
    const next = [...units];
    next[idx] = trimmed;
    setUnits(next);
    setShowEditModal(false);
    setEditingIndex(null);
  };

  const handleDeleteConfirm = () => {
    const idx = actionMenuIndex;
    if (idx == null) return;
    setDeletingIndex(idx);
    setShowDeleteConfirm(true);
    setActionMenuIndex(null);
  };

  const handleConfirmDelete = () => {
    const idx = deletingIndex;
    if (idx == null) return;
    setUnits(units.filter((_, i) => i !== idx));
    setShowDeleteConfirm(false);
    setDeletingIndex(null);
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeletingIndex(null);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="auto" />

      <View style={styles.navBar}>
        <Pressable style={styles.navBack} onPress={() => router.back()}>
          <Text style={styles.navBackText}>‹</Text>
        </Pressable>
        <View style={styles.navTitleWrap}>
          <Text style={styles.navTitle}>Unit</Text>
        </View>
        <Pressable style={styles.navAdd} onPress={handleAdd}>
          <Text style={styles.navAddText}>+</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Units</Text>
          <View style={styles.list}>
            {units.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No units configured yet.</Text>
              </View>
            ) : (
              units.map((unit, index) => (
                <Pressable
                  key={unit}
                  style={styles.listItem}
                  onLongPress={(e) =>
                    handleLongPress(index, e.nativeEvent.locationX, e.nativeEvent.locationY)
                  }
                >
                  <View style={styles.listItemContent}>
                    <Text style={styles.listItemIcon}>#</Text>
                    <Text style={styles.listItemTitle}>{unit}</Text>
                    <Text style={styles.listItemChevron}>›</Text>
                  </View>
                </Pressable>
              ))
            )}
          </View>
        </View>

        {actionMenuIndex != null && (
          <TouchableWithoutFeedback onPress={() => setActionMenuIndex(null)}>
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

        <Modal visible={showAddModal} transparent animationType="fade">
          <TouchableWithoutFeedback onPress={() => setShowAddModal(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer} collapsable={false}>
                <Text style={styles.modalTitle}>Add Unit</Text>
                <TextInput
                  style={styles.modalInput}
                  value={inputValue}
                  onChangeText={setInputValue}
                  placeholder="Enter unit name"
                  autoFocus
                />
                <View style={styles.modalButtonRow}>
                  <Pressable style={styles.modalCancel} onPress={() => setShowAddModal(false)}>
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.modalSave, { backgroundColor: Colors.light.primary }]}
                    onPress={handleSaveAdd}
                  >
                    <Text style={styles.modalSaveText}>Add</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        <Modal visible={showEditModal} transparent animationType="fade">
          <TouchableWithoutFeedback onPress={() => setShowEditModal(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer} collapsable={false}>
                <Text style={styles.modalTitle}>Edit Unit</Text>
                <TextInput
                  style={styles.modalInput}
                  value={inputValue}
                  onChangeText={setInputValue}
                  autoFocus
                />
                <View style={styles.modalButtonRow}>
                  <Pressable style={styles.modalCancel} onPress={() => setShowEditModal(false)}>
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.modalSave, { backgroundColor: Colors.light.primary }]}
                    onPress={handleSaveEdit}
                  >
                    <Text style={styles.modalSaveText}>Save</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        <Modal visible={showDeleteConfirm} transparent animationType="fade">
          <TouchableWithoutFeedback onPress={handleCancelDelete}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer} collapsable={false}>
                <Text style={styles.modalTitle}>Delete Unit</Text>
                <Text style={styles.modalMessage}>
                  Are you sure you want to delete this unit?
                </Text>
                <View style={styles.modalButtonRow}>
                  <Pressable style={styles.modalCancel} onPress={handleCancelDelete}>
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
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.light.background,
    borderBottomWidth: 1 / 3,
    borderBottomColor: Colors.light.backgroundElement,
    zIndex: 100,
  },
  navBack: {
    padding: 8,
  },
  navBackText: {
    fontSize: 22,
    color: Colors.light.primary,
  },
  navTitleWrap: {
    flex: 1,
    alignItems: "center",
  },
  navTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.light.text,
  },
  navAdd: {
    padding: 8,
  },
  navAddText: {
    fontSize: 22,
    fontWeight: "600",
    color: Colors.light.primary,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.light.textSecondary,
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  list: {
    gap: 8,
  },
  listItem: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 12,
    overflow: "hidden",
  },
  listItemContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.backgroundElement,
  },
  listItemIcon: {
    fontSize: 18,
    color: Colors.light.textSecondary,
  },
  listItemTitle: {
    fontSize: 16,
    color: Colors.light.text,
    flex: 1,
    marginHorizontal: 12,
  },
  listItemChevron: {
    fontSize: 16,
    color: Colors.light.textSecondary,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 300,
  },
  modalContainer: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: 16,
    padding: 20,
    width: "88%",
    maxWidth: 340,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: Colors.light.background,
    borderWidth: 1 / 3,
    borderColor: Colors.light.backgroundElement,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.light.text,
    marginBottom: 20,
  },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalCancel: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  modalCancelText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  modalSave: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  modalMessage: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    marginBottom: 24,
    textAlign: "center",
  },
  modalDelete: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalDeleteText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
});
