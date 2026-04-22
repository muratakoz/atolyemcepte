import AsyncStorage from "@react-native-async-storage/async-storage";
import { DEFAULT_SETTINGS, TOOL_KEYS } from "./cnc";

const STORAGE_KEY = "cnc_dashboard_settings_v1";

export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    const mergedTools = { ...DEFAULT_SETTINGS.toolLibrary };
    if (parsed.toolLibrary) {
      TOOL_KEYS.forEach((k) => {
        if (parsed.toolLibrary[k]) {
          mergedTools[k] = {
            ...DEFAULT_SETTINGS.toolLibrary[k],
            ...parsed.toolLibrary[k],
          };
        }
      });
    }
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      prices: { ...DEFAULT_SETTINGS.prices, ...(parsed.prices || {}) },
      toolLibrary: mergedTools,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // swallow — user will be notified via toast/alert elsewhere
  }
}

export async function resetSettings() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS };
}
