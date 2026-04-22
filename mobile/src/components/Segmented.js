import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, fonts, radius } from "../theme";

// 3-step segmented toggle (used for complexity + wear model switcher).
export default function Segmented({ items, value, onChange, accent = "sky", testID }) {
  const activeBg = accent === "orange" ? "rgba(249,115,22,0.15)" : "rgba(14,165,233,0.12)";
  const activeText = accent === "orange" ? colors.orangeLight : colors.skyLight;
  const activeBorder = accent === "orange" ? "rgba(249,115,22,0.4)" : "rgba(14,165,233,0.5)";
  return (
    <View style={styles.wrap} testID={testID}>
      {items.map((it) => {
        const selected = value === it.key;
        return (
          <Pressable
            key={it.key}
            onPress={() => onChange(it.key)}
            style={[
              styles.btn,
              selected && {
                backgroundColor: activeBg,
                borderColor: activeBorder,
              },
            ]}
          >
            {it.icon ? (
              <it.icon size={14} color={selected ? activeText : colors.textMuted} />
            ) : null}
            <Text
              style={[
                styles.label,
                { color: selected ? activeText : colors.textMuted },
              ]}
            >
              {it.label}
            </Text>
            {it.suffix ? (
              <Text style={[styles.suffix, { color: selected ? activeText : colors.textFaint }]}>
                {it.suffix}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    backgroundColor: "rgba(2,6,23,0.8)",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: "transparent",
  },
  label: {
    fontFamily: fonts.headingBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  suffix: {
    fontFamily: fonts.mono,
    fontSize: 9,
    opacity: 0.75,
  },
});
