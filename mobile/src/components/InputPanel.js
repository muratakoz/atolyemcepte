import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { Ruler, Layers3, Gauge, Circle, Hexagon, Cog, User, Briefcase } from "lucide-react-native";
import { COMPLEXITY } from "../lib/cnc";
import { colors, fonts, radius, spacing } from "../theme";
import MaterialPicker from "./MaterialPicker";
import Segmented from "./Segmented";
import NumberField from "./NumberField";

const complexityItems = [
  { key: "simple", label: "Basit", suffix: "×1", icon: Circle },
  { key: "moderate", label: "Orta", suffix: "×1.5", icon: Hexagon },
  { key: "complex", label: "Karmaşık", suffix: "×2.5", icon: Cog },
];

export default function InputPanel({
  length, width, height,
  setLength, setWidth, setHeight,
  materialKey, setMaterialKey,
  complexityKey, setComplexityKey,
  customerName, setCustomerName,
  projectName, setProjectName,
}) {
  return (
    <View style={{ gap: spacing.lg }}>
      <Card icon={User} title="Müşteri Bilgileri" subtitle="PDF ve WhatsApp'ta görünür (opsiyonel)" stepLabel="00 · TEKLIF">
        <View style={{ gap: spacing.md }}>
          <LabeledText
            icon={User}
            label="Müşteri Adı"
            value={customerName}
            onChangeText={setCustomerName}
            placeholder="Örn. Atlas Metal Ltd."
          />
          <LabeledText
            icon={Briefcase}
            label="Proje / Parça"
            value={projectName}
            onChangeText={setProjectName}
            placeholder="Örn. Flanş-42"
          />
        </View>
      </Card>

      <Card icon={Ruler} title="Boyutlar" subtitle="Parça ölçüleri (mm)" stepLabel="01 · GEOMETRI">
        <View style={{ gap: spacing.md }}>
          <NumberField label="Uzunluk" value={length} onChangeText={setLength} suffix="mm" />
          <NumberField label="Genişlik" value={width} onChangeText={setWidth} suffix="mm" />
          <NumberField label="Yükseklik" value={height} onChangeText={setHeight} suffix="mm" />
        </View>
      </Card>

      <Card icon={Layers3} title="Malzeme" subtitle="İşlenecek ham malzeme tipi" stepLabel="02 · HAMMADDE">
        <MaterialPicker value={materialKey} onChange={setMaterialKey} />
      </Card>

      <Card icon={Gauge} title="Karmaşıklık" subtitle="İşleme zorluğu ve hassasiyet" stepLabel="03 · ZORLUK" accent="orange">
        <Segmented
          items={complexityItems}
          value={complexityKey}
          onChange={setComplexityKey}
          accent="sky"
        />
      </Card>
    </View>
  );
}

export function Card({ icon: Icon, title, subtitle, stepLabel, accent = "sky", children }) {
  const iconBg = accent === "orange" ? "rgba(249,115,22,0.1)" : "rgba(14,165,233,0.1)";
  const iconBorder = accent === "orange" ? "rgba(249,115,22,0.35)" : "rgba(14,165,233,0.35)";
  const iconTint = accent === "orange" ? colors.orangeLight : colors.skyLight;
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.iconBox, { backgroundColor: iconBg, borderColor: iconBorder }]}>
            {Icon ? <Icon size={16} color={iconTint} /> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{title}</Text>
            {subtitle ? <Text style={styles.cardSubtitle}>{subtitle}</Text> : null}
          </View>
        </View>
        {stepLabel ? <Text style={styles.stepLabel}>{stepLabel}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function LabeledText({ label, value, onChangeText, placeholder, icon: Icon }) {
  return (
    <View>
      <View style={styles.labelRow}>
        {Icon ? <Icon size={13} color={colors.skyLight} /> : null}
        <Text style={styles.textLabel}>{label}</Text>
      </View>
      <TextInput
        style={styles.textInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        selectionColor={colors.sky}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(15,23,42,0.55)",
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 17,
  },
  cardSubtitle: {
    color: colors.textFaint,
    fontFamily: fonts.bodyRegular,
    fontSize: 11.5,
    marginTop: 2,
  },
  stepLabel: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  textLabel: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(2,6,23,0.9)",
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: "600",
    fontSize: 15,
  },
});
