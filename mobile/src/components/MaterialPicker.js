import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  FlatList,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { X, ChevronDown, Check } from "lucide-react-native";
import {
  MATERIALS,
  MATERIAL_CATEGORIES,
  materialsByCategory,
} from "../lib/cnc";
import { colors, fonts, radius, spacing } from "../theme";

// Grouped modal picker for materials. Shows category headers + filtered items.
export default function MaterialPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const selected = MATERIALS[value] || MATERIALS.aluminum;
  const groups = materialsByCategory();

  // Build flat data list with section headers for FlatList
  const data = [];
  Object.entries(groups).forEach(([cat, keys]) => {
    if (!keys.length) return;
    data.push({ type: "header", cat });
    keys.forEach((k) => data.push({ type: "item", key: k, m: MATERIALS[k] }));
  });

  return (
    <>
      <Pressable style={styles.trigger} onPress={() => setOpen(true)}>
        <View style={{ flex: 1 }}>
          <Text style={styles.selectedLabel}>{selected.label}</Text>
          <Text style={styles.selectedMeta}>
            ρ {selected.density} · μ {selected.machinability}
          </Text>
        </View>
        <ChevronDown size={18} color={colors.textMuted} />
      </Pressable>

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <SafeAreaView style={styles.sheet}>
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Malzeme Seç</Text>
                <Text style={styles.subtitle}>18 malzeme · 4 kategori</Text>
              </View>
              <Pressable onPress={() => setOpen(false)} hitSlop={12}>
                <X size={22} color={colors.textMuted} />
              </Pressable>
            </View>

            <FlatList
              data={data}
              keyExtractor={(it, idx) =>
                it.type === "header" ? `h-${it.cat}` : `i-${it.key}-${idx}`
              }
              renderItem={({ item }) => {
                if (item.type === "header") {
                  return (
                    <Text style={styles.groupHeader}>
                      {MATERIAL_CATEGORIES[item.cat]}
                    </Text>
                  );
                }
                const isActive = item.key === value;
                return (
                  <Pressable
                    style={[styles.row, isActive && styles.rowActive]}
                    onPress={() => {
                      onChange(item.key);
                      setOpen(false);
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.rowLabel,
                          isActive && { color: colors.skyLight },
                        ]}
                      >
                        {item.m.label}
                      </Text>
                      <Text style={styles.rowMeta}>
                        ρ {item.m.density} · μ {item.m.machinability} · {item.m.defaultPricePerKg} ₺/kg
                      </Text>
                    </View>
                    {isActive ? (
                      <Check size={18} color={colors.sky} />
                    ) : null}
                  </Pressable>
                );
              }}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              contentContainerStyle={{ paddingBottom: 40 }}
            />
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    minHeight: 56,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(2,6,23,0.9)",
    borderRadius: radius.md,
    gap: 12,
  },
  selectedLabel: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 15,
  },
  selectedMeta: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 11,
    marginTop: 2,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    maxHeight: "85%",
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 18,
  },
  subtitle: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 11,
    marginTop: 2,
    letterSpacing: 1,
  },
  groupHeader: {
    color: colors.skyLight,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  rowActive: {
    backgroundColor: "rgba(14,165,233,0.08)",
  },
  rowLabel: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 15,
  },
  rowMeta: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 10.5,
    marginTop: 2,
  },
  sep: { height: 1, backgroundColor: "rgba(30,41,59,0.5)" },
});
