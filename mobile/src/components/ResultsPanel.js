import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import {
  Weight,
  Coins,
  Timer,
  Activity,
  FileDown,
  Sparkles,
  MessageCircle,
  TrendingUp,
  Wrench,
  Package,
  Receipt,
} from "lucide-react-native";
import { formatNumber, formatCurrency, TOOL_TYPES, TOOL_KEYS } from "../lib/cnc";
import { colors, fonts, radius, shadows, spacing } from "../theme";
import MetricCard from "./MetricCard";

export default function ResultsPanel({
  result,
  settings,
  advancedMode,
  onGeneratePDF,
  onShareWhatsApp,
  isValid,
}) {
  const {
    weightKg,
    materialCost,
    machiningTimeMin,
    machiningCost,
    toolingCost,
    toolingBreakdown,
    postProcessingCost,
    coatingCost,
    logisticsCost,
    productionCost,
    profitAmount,
    profitMarginPct,
    taxRatePct,
    taxAmount,
    customerPrice,
    volumeCm3,
  } = result;
  const c = settings.currency;

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={styles.liveRow}>
        <View style={styles.dot} />
        <View style={{ flex: 1 }}>
          <Text style={styles.liveTitle}>Anlık Hesaplama</Text>
          <Text style={styles.liveSub}>
            {advancedMode
              ? "Gelişmiş mod · Kuruşu kuruşuna maliyet"
              : "Basit mod · Anlık teklif"}
          </Text>
        </View>
        <Text style={styles.liveBadge}>· CANLI</Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
        <MetricCard label="Ağırlık" value={formatNumber(weightKg, 3)} unit="kg" Icon={Weight} />
        <MetricCard label="Malzeme" value={formatNumber(materialCost, 2)} unit={c} Icon={Coins} />
        <MetricCard label="Süre" value={formatNumber(machiningTimeMin, 2)} unit="dk" Icon={Timer} />
        <MetricCard label="Hacim" value={formatNumber(volumeCm3, 2)} unit="cm³" Icon={Activity} />
      </View>

      {/* Breakdown */}
      <View style={styles.breakdown}>
        <View style={styles.breakdownHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <TrendingUp size={14} color={colors.skyLight} />
            <Text style={styles.breakdownLabel}>
              {advancedMode ? "Gerçek Maliyet → Teklif" : "Maliyet → Satış"}
            </Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {advancedMode ? "Detaylı" : "Analiz"}
            </Text>
          </View>
        </View>

        <Row label="Hammadde" value={formatCurrency(result.rawMaterialCost, c)} />
        <Row label={`Hurda Payı (%${result.scrapPct})`} value={formatCurrency(result.scrapCost, c)} muted />
        <Row
          label={`İşçilik${advancedMode ? ` (${formatNumber(result.minuteRate, 2)} ${c}/dk)` : ""}`}
          value={formatCurrency(machiningCost, c)}
          Icon={Timer}
        />

        {advancedMode ? (
          <>
            <View style={styles.sep} />
            <Row label="Takım Aşınması" value={formatCurrency(toolingCost, c)} Icon={Wrench} />
            {TOOL_KEYS.filter((k) => toolingBreakdown?.[k]?.active).map((k) => (
              <Row
                key={k}
                label={`· ${TOOL_TYPES[k].label}`}
                value={formatCurrency(toolingBreakdown[k].perPartCost, c)}
                muted
                inset
              />
            ))}
            <Row
              label="Ek İşlemler"
              value={formatCurrency(postProcessingCost, c)}
              Icon={Package}
            />
            {coatingCost > 0 ? (
              <Row label="· Kaplama / Boya" value={formatCurrency(coatingCost, c)} muted inset />
            ) : null}
            {logisticsCost > 0 ? (
              <Row label="· Lojistik / Paketleme" value={formatCurrency(logisticsCost, c)} muted inset />
            ) : null}
          </>
        ) : null}

        <View style={styles.sepStrong} />
        <Row
          label={advancedMode ? "Üretim Maliyeti" : "Toplam Maliyet"}
          value={formatCurrency(productionCost, c)}
          strong
        />
        <Row
          label={`Kâr Marjı (%${profitMarginPct})`}
          value={formatCurrency(profitAmount, c)}
          accent="orange"
        />
        {advancedMode && taxAmount > 0 ? (
          <Row
            label={`Vergi / KDV (%${taxRatePct})`}
            value={formatCurrency(taxAmount, c)}
            accent="orange"
            Icon={Receipt}
          />
        ) : null}
      </View>

      {/* Customer price card */}
      <View style={styles.totalCard}>
        <View style={styles.totalHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Sparkles size={14} color={colors.orangeLight} />
            <Text style={styles.totalLabel}>
              {advancedMode ? "Müşteri Teklif Fiyatı" : "Satış Fiyatı (Teklif)"}
            </Text>
          </View>
          <View style={styles.totalBadge}>
            <Text style={styles.totalBadgeText}>
              {advancedMode ? "KDV Dahil" : "Net"}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8, marginTop: 8 }}>
          <Text style={styles.totalValue} numberOfLines={1} adjustsFontSizeToFit>
            {formatNumber(customerPrice, 2)}
          </Text>
          <Text style={styles.totalCurrency}>{c}</Text>
        </View>
        <View style={styles.totalFooter}>
          <Text style={styles.totalFooterLabel}>Gerçek Maliyetiniz</Text>
          <Text style={styles.totalFooterValue}>{formatCurrency(productionCost, c)}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={{ gap: spacing.sm }}>
        <Pressable
          onPress={onGeneratePDF}
          disabled={!isValid}
          style={({ pressed }) => [
            styles.pdfBtn,
            !isValid && { opacity: 0.4 },
            pressed && { opacity: 0.85 },
          ]}
        >
          <FileDown size={18} color="#0f172a" />
          <Text style={styles.pdfBtnText}>PDF Teklif Oluştur</Text>
        </Pressable>
        <Pressable
          onPress={onShareWhatsApp}
          disabled={!isValid}
          style={({ pressed }) => [
            styles.waBtn,
            !isValid && { opacity: 0.4 },
            pressed && { opacity: 0.85 },
          ]}
        >
          <MessageCircle size={18} color={colors.emerald} />
          <Text style={styles.waBtnText}>WhatsApp ile Paylaş</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Row({ label, value, strong, muted, inset, accent, Icon }) {
  const valueColor =
    accent === "orange"
      ? colors.orangeLight
      : strong
        ? colors.text
        : muted
          ? colors.textMuted
          : "#e2e8f0";
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 4,
        paddingLeft: inset ? 14 : 0,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
        {Icon ? <Icon size={12} color={colors.textMuted} /> : null}
        <Text
          style={{
            color: muted ? colors.textFaint : colors.textMuted,
            fontFamily: fonts.mono,
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 0.8,
          }}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
      <Text
        style={{
          color: valueColor,
          fontFamily: strong ? fonts.monoBold : fonts.mono,
          fontSize: strong ? 14 : 12,
          fontWeight: strong ? "700" : "600",
        }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  liveRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.sky,
    ...shadows.neonSky,
  },
  liveTitle: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 17,
  },
  liveSub: {
    color: colors.textFaint,
    fontFamily: fonts.bodyRegular,
    fontSize: 11,
    marginTop: 1,
  },
  liveBadge: {
    color: colors.skyLight,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 2.5,
  },
  breakdown: {
    backgroundColor: "rgba(2,6,23,0.8)",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 16,
    gap: 4,
  },
  breakdownHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  breakdownLabel: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  badge: {
    borderWidth: 1,
    borderColor: "rgba(14,165,233,0.35)",
    backgroundColor: "rgba(14,165,233,0.08)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    color: colors.skyLight,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  sep: { height: 1, backgroundColor: "rgba(30,41,59,0.6)", marginVertical: 6 },
  sepStrong: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
  totalCard: {
    backgroundColor: "rgba(15,23,42,0.85)",
    borderWidth: 1.5,
    borderColor: colors.borderOrange,
    borderRadius: radius.xl,
    padding: 20,
    ...shadows.neonOrange,
  },
  totalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalLabel: {
    color: colors.orangeLight,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2.5,
    textTransform: "uppercase",
  },
  totalBadge: {
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.35)",
    backgroundColor: "rgba(249,115,22,0.08)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  totalBadgeText: {
    color: colors.orangeLight,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  totalValue: {
    color: colors.orangeLight,
    fontFamily: fonts.monoBold,
    fontSize: 40,
    letterSpacing: -1,
    fontWeight: "900",
  },
  totalCurrency: {
    color: colors.orangeLight,
    fontFamily: fonts.mono,
    fontSize: 18,
    opacity: 0.8,
  },
  totalFooter: {
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalFooterLabel: {
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  totalFooterValue: {
    color: "#e2e8f0",
    fontFamily: fonts.monoBold,
    fontSize: 13,
    fontWeight: "700",
  },
  pdfBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 54,
    borderRadius: radius.lg,
    backgroundColor: colors.orange,
    ...shadows.neonOrange,
  },
  pdfBtnText: {
    color: "#0f172a",
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  waBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 54,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.45)",
    backgroundColor: "rgba(16,185,129,0.1)",
  },
  waBtnText: {
    color: colors.emerald,
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
