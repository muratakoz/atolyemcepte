import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/Header";
import InputPanel from "../components/InputPanel";
import AdvancedInputs from "../components/AdvancedInputs";
import ResultsPanel from "../components/ResultsPanel";
import AdminSettingsModal from "../components/AdminSettingsModal";
import {
  calculateQuote,
  MATERIALS,
  COMPLEXITY,
  TOOL_KEYS,
  DEFAULT_SETTINGS,
} from "../lib/cnc";
import { loadSettings, saveSettings } from "../lib/storage";
import { generateAndSharePDF } from "../lib/pdf";
import { shareOnWhatsApp } from "../lib/whatsapp";
import { colors, spacing } from "../theme";

const defaultTools = Object.fromEntries(TOOL_KEYS.map((k) => [k, false]));

export default function CNCDashboardScreen() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loadedOnce, setLoadedOnce] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [length, setLength] = useState("100");
  const [width, setWidth] = useState("80");
  const [height, setHeight] = useState("40");
  const [materialKey, setMaterialKey] = useState("aluminum");
  const [complexityKey, setComplexityKey] = useState("moderate");

  const [advancedMode, setAdvancedMode] = useState(false);
  const [selectedTools, setSelectedTools] = useState(defaultTools);
  const [coatingCost, setCoatingCost] = useState("");
  const [logisticsCost, setLogisticsCost] = useState("");

  const [adminOpen, setAdminOpen] = useState(false);

  // Load settings once from AsyncStorage
  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      setSettings(s);
      setLoadedOnce(true);
    })();
  }, []);

  // Persist on change (skip the initial default render)
  useEffect(() => {
    if (loadedOnce) saveSettings(settings);
  }, [settings, loadedOnce]);

  const result = useMemo(
    () =>
      calculateQuote({
        length,
        width,
        height,
        materialKey,
        complexityKey,
        settings,
        advancedMode,
        selectedTools,
        coatingCost,
        logisticsCost,
      }),
    [
      length,
      width,
      height,
      materialKey,
      complexityKey,
      settings,
      advancedMode,
      selectedTools,
      coatingCost,
      logisticsCost,
    ],
  );

  const isValid =
    Number(length) > 0 &&
    Number(width) > 0 &&
    Number(height) > 0 &&
    result.totalQuote > 0;

  const payload = () => ({
    customerName,
    projectName,
    length,
    width,
    height,
    material: MATERIALS[materialKey],
    complexity: COMPLEXITY[complexityKey],
    result,
    settings,
    advancedMode,
    selectedTools,
  });

  const handlePDF = async () => {
    if (!isValid) {
      Alert.alert("Geçersiz veri", "Lütfen geçerli boyutlar ve ayarlar girin.");
      return;
    }
    try {
      const { quoteId } = await generateAndSharePDF(payload());
      // success — share dialog already opened by expo-sharing
      // Optional: show a toast. Native alert kept minimal here.
      console.log("PDF oluşturuldu:", quoteId);
    } catch (e) {
      Alert.alert("PDF oluşturulamadı", String(e?.message || e));
    }
  };

  const handleWhatsApp = async () => {
    if (!isValid) {
      Alert.alert("Geçersiz veri", "Paylaşmadan önce geçerli boyutlar girin.");
      return;
    }
    try {
      await shareOnWhatsApp(payload());
    } catch (e) {
      Alert.alert("WhatsApp açılamadı", String(e?.message || e));
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Header
            advancedMode={advancedMode}
            setAdvancedMode={setAdvancedMode}
            onOpenAdmin={() => setAdminOpen(true)}
          />

          <InputPanel
            length={length}
            width={width}
            height={height}
            setLength={setLength}
            setWidth={setWidth}
            setHeight={setHeight}
            materialKey={materialKey}
            setMaterialKey={setMaterialKey}
            complexityKey={complexityKey}
            setComplexityKey={setComplexityKey}
            customerName={customerName}
            setCustomerName={setCustomerName}
            projectName={projectName}
            setProjectName={setProjectName}
          />

          {advancedMode ? (
            <AdvancedInputs
              settings={settings}
              selectedTools={selectedTools}
              setSelectedTools={setSelectedTools}
              coatingCost={coatingCost}
              setCoatingCost={setCoatingCost}
              logisticsCost={logisticsCost}
              setLogisticsCost={setLogisticsCost}
              machiningTimeMin={result.machiningTimeMin}
            />
          ) : null}

          <ResultsPanel
            result={result}
            settings={settings}
            advancedMode={advancedMode}
            onGeneratePDF={handlePDF}
            onShareWhatsApp={handleWhatsApp}
            isValid={isValid}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <AdminSettingsModal
        visible={adminOpen}
        onClose={() => setAdminOpen(false)}
        settings={settings}
        onSave={setSettings}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.xl,
    paddingBottom: 40,
  },
});
