import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, fonts, radius } from "../theme";

// Card that displays a single metric (e.g. Weight, Cost) with accent stripe.
export default function MetricCard({ label, value, unit, Icon, accent = "sky" }) {
  const tint = accent === "orange" ? colors.orangeLight : colors.skyLight;
  const bg = accent === "orange" ? "rgba(249,115,22,0.1)" : "rgba(14,165,233,0.1)";
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: bg, borderColor: tint + "55" },
          ]}
        >
          {Icon ? <Icon size={15} color={tint} /> : null}
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>
      <View style={styles.valueRow}>
        <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        <Text style={styles.unit}>{unit}</Text>
      </View>
      {/* Left accent stripe */}
      <View style={[styles.stripe, { backgroundColor: tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(2,6,23,0.8)",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 16,
    overflow: "hidden",
    flex: 1,
    minWidth: "48%",
    position: "relative",
  },
  stripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 2,
    opacity: 0.6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 9.5,
    letterSpacing: 2.5,
    textTransform: "uppercase",
    flexShrink: 1,
    textAlign: "right",
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  value: {
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 26,
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  unit: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 11,
  },
});
