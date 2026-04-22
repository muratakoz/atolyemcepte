import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Wrench, Package, Sparkles, Truck } from "lucide-react-native";
import { TOOL_KEYS, TOOL_TYPES } from "../lib/cnc";
import { colors, fonts, radius, spacing } from "../theme";
import { Card } from "./InputPanel";
import ToggleRow from "./ToggleRow";
import NumberField from "./NumberField";

// Advanced-mode-only cluster: tooling picker + post-processing.
export default function AdvancedInputs({
  settings,
  selectedTools,
  setSelectedTools,
  coatingCost,
  setCoatingCost,
  logisticsCost,
  setLogisticsCost,
  machiningTimeMin = 0,
}) {
  const wearModel = settings.toolWearModel === "perTime" ? "perTime" : "perPart";
  const toggleTool = (k) => setSelectedTools((p) => ({ ...p, [k]: !p[k] }));

  return (
    <View style={{ gap: spacing.lg }}>
      <Card
        icon={Wrench}
        title="Takım & Uç"
        subtitle={
          wearModel === "perTime"
            ? "Süre bazlı aşınma — iş süresine göre dinamik"
            : "Parça bazlı aşınma — sabit birim maliyet"
        }
        stepLabel="04 · TOOLING"
        accent="orange"
      >
        <View style={{ gap: spacing.sm }}>
          {TOOL_KEYS.map((k) => {
            const t = TOOL_TYPES[k];
            const cfg = settings.toolLibrary?.[k] || {
              unitPrice: t.defaultUnitPrice,
              partsPerLife: t.defaultPartsPerLife,
              lifeMinutes: t.defaultLifeMinutes,
            };
            const unitPrice = Number(cfg.unitPrice) || 0;
            const perPart =
              wearModel === "perTime"
                ? unitPrice *
                  (machiningTimeMin /
                    Math.max(Number(cfg.lifeMinutes) || 1, 1))
                : unitPrice / Math.max(Number(cfg.partsPerLife) || 1, 1);
            return (
              <ToggleRow
                key={k}
                title={t.label}
                description={t.description}
                active={!!selectedTools[k]}
                onToggle={() => toggleTool(k)}
                rightContent={
                  <Text style={styles.perPart}>
                    Parça başı:{" "}
                    <Text
                      style={{
                        color: selectedTools[k]
                          ? colors.orangeLight
                          : colors.textMuted,
                      }}
                    >
                      {perPart.toFixed(2)} ₺
                    </Text>
                  </Text>
                }
              />
            );
          })}
        </View>
      </Card>

      <Card
        icon={Package}
        title="Ek İşlemler"
        subtitle="Kaplama, boya ve lojistik masrafları (opsiyonel)"
        stepLabel="05 · POST"
      >
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <NumberField
            label="Kaplama / Boya"
            value={coatingCost}
            onChangeText={setCoatingCost}
            suffix="₺"
            icon={Sparkles}
            placeholder="0"
          />
          <NumberField
            label="Lojistik"
            value={logisticsCost}
            onChangeText={setLogisticsCost}
            suffix="₺"
            icon={Truck}
            placeholder="0"
          />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  perPart: {
    marginTop: 4,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textFaint,
  },
});
