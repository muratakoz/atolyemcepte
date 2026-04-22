import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import {
  X,
  Save,
  RotateCcw,
  Wrench,
  Coins,
  Gauge,
  TrendingUp,
  Receipt,
  Timer,
} from "lucide-react-native";
import {
  MATERIALS,
  MATERIAL_CATEGORIES,
  materialsByCategory,
  TOOL_TYPES,
  TOOL_KEYS,
  TOOL_WEAR_MODELS,
  DEFAULT_SETTINGS,
} from "../lib/cnc";
import NumberField from "./NumberField";
import { colors, fonts, radius, spacing } from "../theme";

export default function AdminSettingsModal({ visible, onClose, settings, onSave }) {
  const [local, setLocal] = useState(settings);

  useEffect(() => {
    if (visible) setLocal(settings);
  }, [visible, settings]);

  const updatePrice = (key, value) =>
    setLocal((s) => ({
      ...s,
      prices: { ...s.prices, [key]: Number(value) || 0 },
    }));

  const updateTool = (key, field, value) =>
    setLocal((s) => ({
      ...s,
      toolLibrary: {
        ...s.toolLibrary,
        [key]: { ...s.toolLibrary[key], [field]: Number(value) || 0 },
      },
    }));

  const save = () => {
    onSave(local);
    onClose();
  };

  const resetDefaults = () => setLocal({ ...DEFAULT_SETTINGS });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
              <View style={styles.headerIcon}>
                <Wrench size={18} color={colors.orangeLight} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Yönetici Ayarları</Text>
                <Text style={styles.subtitle}>Fiyat, tezgah, vergi, takım kütüphanesi</Text>
              </View>
            </View>
            <Pressable onPress={onClose} hitSlop={12}>
              <X size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.xxl }}>
            {/* Material prices */}
            <Section icon={Coins} title="Malzeme Fiyatları" hint="₺ / kg">
              {Object.entries(materialsByCategory()).map(([cat, keys]) =>
                keys.length === 0 ? null : (
                  <View key={cat} style={{ gap: spacing.sm, marginTop: spacing.md }}>
                    <GroupHeader label={MATERIAL_CATEGORIES[cat]} />
                    {keys.map((k) => {
                      const m = MATERIALS[k];
                      return (
                        <View key={k} style={styles.priceRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.rowLabel}>{m.label}</Text>
                            <Text style={styles.rowMeta}>
                              ρ {m.density} · μ {m.machinability}
                            </Text>
                          </View>
                          <View style={{ width: 110 }}>
                            <NumberField
                              label=""
                              value={local.prices?.[k]}
                              onChangeText={(v) => updatePrice(k, v)}
                              suffix="₺"
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                ),
              )}
            </Section>

            {/* Machine */}
            <Section icon={Gauge} title="Tezgah Parametreleri">
              <View style={{ gap: spacing.md, marginTop: spacing.md }}>
                <NumberField
                  label="Saatlik Ücret (Basit Mod)"
                  suffix="₺/sa"
                  value={local.machineHourlyRate}
                  onChangeText={(v) =>
                    setLocal((s) => ({ ...s, machineHourlyRate: Number(v) || 0 }))
                  }
                />
                <NumberField
                  label="Dakika Maliyeti (Gelişmiş)"
                  suffix="₺/dk"
                  icon={Timer}
                  value={local.machineMinuteRate}
                  onChangeText={(v) =>
                    setLocal((s) => ({ ...s, machineMinuteRate: Number(v) || 0 }))
                  }
                />
                <NumberField
                  label="Temel İşleme Hızı"
                  suffix="×"
                  value={local.baseSpeed}
                  onChangeText={(v) =>
                    setLocal((s) => ({ ...s, baseSpeed: Number(v) || 0.1 }))
                  }
                  keyboardType="decimal-pad"
                />
              </View>
            </Section>

            {/* Commercial */}
            <Section icon={TrendingUp} title="Ticari Ayarlar">
              <View style={{ gap: spacing.md, marginTop: spacing.md }}>
                <NumberField
                  label="Kâr Marjı"
                  suffix="%"
                  accent="orange"
                  value={local.profitMarginPct}
                  onChangeText={(v) =>
                    setLocal((s) => ({ ...s, profitMarginPct: Number(v) || 0 }))
                  }
                />
                <NumberField
                  label="Hurda / Fire Payı"
                  suffix="%"
                  value={local.scrapPct}
                  onChangeText={(v) =>
                    setLocal((s) => ({ ...s, scrapPct: Number(v) || 0 }))
                  }
                />
                <NumberField
                  label="Vergi Oranı (KDV)"
                  suffix="%"
                  icon={Receipt}
                  value={local.taxRatePct}
                  onChangeText={(v) =>
                    setLocal((s) => ({ ...s, taxRatePct: Number(v) || 0 }))
                  }
                />
              </View>
            </Section>

            {/* Tool library + wear model */}
            <Section icon={Wrench} title="Takım Kütüphanesi">
              <View style={styles.wearSwitcher}>
                {Object.values(TOOL_WEAR_MODELS).map((m) => {
                  const active = local.toolWearModel === m.key;
                  return (
                    <Pressable
                      key={m.key}
                      onPress={() =>
                        setLocal((s) => ({ ...s, toolWearModel: m.key }))
                      }
                      style={[
                        styles.wearBtn,
                        active && {
                          backgroundColor: "rgba(249,115,22,0.12)",
                          borderColor: "rgba(249,115,22,0.4)",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.wearBtnText,
                          active && { color: colors.orangeLight },
                        ]}
                      >
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.wearHint}>
                {local.toolWearModel === "perTime"
                  ? "Süre Bazlı: Maliyet = Birim Fiyat × (İşleme Süresi / Ömür dk)"
                  : "Parça Bazlı: Maliyet = Birim Fiyat / Üretilecek Parça Sayısı"}
              </Text>

              <View style={{ gap: spacing.md, marginTop: spacing.md }}>
                {TOOL_KEYS.map((k) => {
                  const t = TOOL_TYPES[k];
                  const cfg = local.toolLibrary?.[k] || {};
                  const unitPrice = Number(cfg.unitPrice) || 0;
                  const preview =
                    local.toolWearModel === "perTime"
                      ? `${(unitPrice / Math.max(Number(cfg.lifeMinutes) || 1, 1)).toFixed(2)} ₺/dk`
                      : `${(unitPrice / Math.max(Number(cfg.partsPerLife) || 1, 1)).toFixed(2)} ₺/parça`;
                  return (
                    <View key={k} style={styles.toolCard}>
                      <View style={styles.toolHeader}>
                        <Text style={styles.toolLabel}>{t.label}</Text>
                        <Text style={styles.toolPreview}>{preview}</Text>
                      </View>
                      <View style={{ flexDirection: "row", gap: 8 }}>
                        <NumberField
                          label="Birim"
                          suffix="₺"
                          value={cfg.unitPrice}
                          onChangeText={(v) => updateTool(k, "unitPrice", v)}
                        />
                        <NumberField
                          label="Parça Ömrü"
                          suffix="adet"
                          value={cfg.partsPerLife}
                          onChangeText={(v) => updateTool(k, "partsPerLife", v)}
                        />
                        <NumberField
                          label="Süre Ömrü"
                          suffix="dk"
                          value={cfg.lifeMinutes}
                          onChangeText={(v) => updateTool(k, "lifeMinutes", v)}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </Section>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={resetDefaults} style={styles.resetBtn}>
              <RotateCcw size={14} color={colors.textMuted} />
              <Text style={styles.resetText}>Varsayılan</Text>
            </Pressable>
            <Pressable onPress={save} style={styles.saveBtn}>
              <Save size={14} color="#0f172a" />
              <Text style={styles.saveText}>Kaydet</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function Section({ icon: Icon, title, hint, children }) {
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {Icon ? <Icon size={15} color={colors.skyLight} /> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
        {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function GroupHeader({ label }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: spacing.sm }}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
      <Text style={styles.groupText}>{label}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: "92%",
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: "rgba(249,115,22,0.12)",
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 18,
  },
  subtitle: {
    color: colors.textFaint,
    fontFamily: fonts.bodyRegular,
    fontSize: 11,
    marginTop: 2,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fonts.headingBold,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  sectionHint: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 10,
    marginLeft: "auto",
    letterSpacing: 1,
  },
  groupText: {
    color: colors.skyLight,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "rgba(15,23,42,0.6)",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  rowLabel: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 13,
  },
  rowMeta: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 10,
    marginTop: 2,
  },
  wearSwitcher: {
    flexDirection: "row",
    marginTop: spacing.md,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  wearBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  wearBtnText: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2.5,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  wearHint: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 10,
    marginTop: 8,
  },
  toolCard: {
    padding: 12,
    backgroundColor: "rgba(15,23,42,0.6)",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    gap: 8,
  },
  toolHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toolLabel: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 13,
  },
  toolPreview: {
    color: colors.orangeLight,
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  footer: {
    flexDirection: "row",
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surfaceSolid,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  resetText: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 13,
  },
  saveBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    backgroundColor: colors.orange,
    borderRadius: radius.md,
  },
  saveText: {
    color: "#0f172a",
    fontFamily: fonts.heading,
    fontWeight: "900",
    fontSize: 13,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
