import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts as useExo2, Exo_2_700Bold, Exo_2_800ExtraBold } from "@expo-google-fonts/exo-2";
import {
  useFonts as useIBM,
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
} from "@expo-google-fonts/ibm-plex-sans";
import {
  useFonts as useJetBrains,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from "@expo-google-fonts/jetbrains-mono";
import CNCDashboardScreen from "./src/screens/CNCDashboardScreen";
import { colors } from "./src/theme";

export default function App() {
  // Load three font families in parallel. Expo Google Fonts package names
  // the default export as e.g. `Exo_2_800ExtraBold`; we alias via `fonts.js`
  // to Exo2_800ExtraBold when using them via StyleSheet.
  const [exoLoaded] = useExo2({
    Exo2_700Bold: Exo_2_700Bold,
    Exo2_800ExtraBold: Exo_2_800ExtraBold,
  });
  const [ibmLoaded] = useIBM({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
  });
  const [jbLoaded] = useJetBrains({
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });

  const ready = exoLoaded && ibmLoaded && jbLoaded;

  // On web we don't gate render on fonts: show UI immediately with system
  // fallback; custom TTFs swap in when ready. Keeps preview snappy.
  const gate = typeof window !== "undefined" ? false : !ready;

  if (gate) {
    return (
      <View style={styles.splash}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={colors.sky} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={colors.bg} />
      <CNCDashboardScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
});
