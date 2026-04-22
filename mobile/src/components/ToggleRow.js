import React from "react";
import { View, Text, Pressable, Switch, StyleSheet } from "react-native";
import { colors, fonts, radius } from "../theme";

// Row with label + description + right-side control (switch or custom).
export default function ToggleRow({
  title,
  description,
  active,
  onToggle,
  rightContent,
  accent = "orange",
}) {
  const activeBorder =
    accent === "orange" ? "rgba(249,115,22,0.5)" : "rgba(14,165,233,0.5)";
  const activeBg =
    accent === "orange" ? "rgba(249,115,22,0.06)" : "rgba(14,165,233,0.06)";
  const activeText =
    accent === "orange" ? colors.orangeLight : colors.skyLight;
  return (
    <Pressable
      onPress={onToggle}
      style={[
        styles.wrap,
        active && { borderColor: activeBorder, backgroundColor: activeBg },
      ]}
    >
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text
          style={[styles.title, active && { color: activeText }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {description ? (
          <Text style={styles.desc} numberOfLines={1}>
            {description}
          </Text>
        ) : null}
        {rightContent}
      </View>
      <Switch
        value={!!active}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.orange }}
        thumbColor="#fff"
        ios_backgroundColor={colors.border}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(15,23,42,0.6)",
    borderRadius: radius.md,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 14,
  },
  desc: {
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 10,
    marginTop: 2,
  },
});
