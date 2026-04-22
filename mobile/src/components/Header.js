import React from "react";
import { View, Text, Pressable, Switch, StyleSheet } from "react-native";
import { Cpu, Settings2, Sliders } from "lucide-react-native";
import { colors, fonts, radius, shadows, spacing } from "../theme";

export default function Header({ advancedMode, setAdvancedMode, onOpenAdmin }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.left}>
        <View style={styles.logo}>
          <Cpu size={22} color={colors.skyLight} />
          <View style={styles.dot} />
        </View>
        <View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={styles.title}>CNC TEKLİF PANOSU</Text>
            <View style={styles.versionPill}>
              <Text style={styles.versionText}>v1.2</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>Endüstriyel hassasiyette fiyatlandırma</Text>
        </View>
      </View>

      <View style={styles.right}>
        <Pressable
          style={[
            styles.advPill,
            advancedMode && {
              borderColor: "rgba(249,115,22,0.5)",
              backgroundColor: "rgba(249,115,22,0.1)",
            },
          ]}
          onPress={() => setAdvancedMode(!advancedMode)}
        >
          <Sliders
            size={14}
            color={advancedMode ? colors.orangeLight : colors.textMuted}
          />
          <Text
            style={[
              styles.advText,
              { color: advancedMode ? colors.orangeLight : colors.textMuted },
            ]}
          >
            Gelişmiş
          </Text>
          <Switch
            value={advancedMode}
            onValueChange={setAdvancedMode}
            trackColor={{ false: colors.border, true: colors.orange }}
            thumbColor="#fff"
            ios_backgroundColor={colors.border}
            style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
          />
        </Pressable>

        <Pressable style={styles.settingsBtn} onPress={onOpenAdmin}>
          <Settings2 size={16} color={colors.text} />
          <Text style={styles.settingsText}>Ayarlar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
    rowGap: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
    flexShrink: 1,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: "rgba(14,165,233,0.15)",
    borderWidth: 1,
    borderColor: "rgba(14,165,233,0.4)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    ...shadows.neonSky,
  },
  dot: {
    position: "absolute",
    top: -3,
    right: -3,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.orange,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  versionPill: {
    borderWidth: 1,
    borderColor: "rgba(14,165,233,0.35)",
    backgroundColor: "rgba(14,165,233,0.1)",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  versionText: {
    color: colors.skyLight,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: fonts.bodyRegular,
    fontSize: 11,
    marginTop: 2,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flexShrink: 0,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  advPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(15,23,42,0.6)",
    borderRadius: radius.md,
  },
  advText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  settingsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(15,23,42,0.6)",
    borderRadius: radius.md,
  },
  settingsText: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 13,
  },
});
