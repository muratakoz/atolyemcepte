import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { colors, fonts, radius, spacing } from "../theme";

// Reusable numeric input with label + suffix. Works on iOS + Android.
export default function NumberField({
  label,
  value,
  onChangeText,
  suffix = "",
  icon: Icon,
  placeholder = "0",
  accent = "sky", // "sky" | "orange"
  keyboardType = "numeric",
  editable = true,
}) {
  const tintColor = accent === "orange" ? colors.orangeLight : colors.skyLight;
  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        {Icon ? <Icon size={13} color={tintColor} /> : null}
        <Text style={styles.label}>{label}</Text>
      </View>
      <View style={styles.inputBox}>
        <TextInput
          style={styles.input}
          value={value === undefined || value === null ? "" : String(value)}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          placeholder={placeholder}
          placeholderTextColor={colors.textFaint}
          editable={editable}
          selectionColor={colors.sky}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minWidth: 100 },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  label: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  inputBox: {
    position: "relative",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(2,6,23,0.9)",
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 52,
    justifyContent: "center",
  },
  input: {
    color: colors.text,
    fontFamily: fonts.monoBold,
    fontSize: 20,
    letterSpacing: -0.2,
    paddingRight: 32,
  },
  suffix: {
    position: "absolute",
    right: 12,
    top: "50%",
    marginTop: -7,
    color: colors.textFaint,
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
