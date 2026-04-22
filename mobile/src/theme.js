// Theme tokens for CNC Teklif Panosu mobile.
// Mirrors the web design system (Slate-950 + Sky-500 + Orange-500).

export const colors = {
  bg: "#020617", // slate-950
  surface: "#0f172a", // slate-900
  surfaceAlt: "rgba(15, 23, 42, 0.6)",
  surfaceSolid: "#0b1220",
  border: "#1e293b", // slate-800
  borderSubtle: "rgba(255,255,255,0.08)",
  borderAccent: "rgba(14,165,233,0.35)",
  borderOrange: "rgba(249,115,22,0.4)",

  text: "#f8fafc", // slate-50
  textMuted: "#94a3b8", // slate-400
  textFaint: "#64748b", // slate-500

  sky: "#0ea5e9",
  skyLight: "#38bdf8",
  skyBg: "rgba(14,165,233,0.1)",

  orange: "#f97316",
  orangeLight: "#fb923c",
  orangeBg: "rgba(249,115,22,0.1)",

  emerald: "#10b981",
  emeraldBg: "rgba(16,185,129,0.1)",

  danger: "#ef4444",
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const fonts = {
  heading: "Exo2_800ExtraBold",
  headingBold: "Exo2_700Bold",
  body: "IBMPlexSans_500Medium",
  bodyRegular: "IBMPlexSans_400Regular",
  mono: "JetBrainsMono_500Medium",
  monoBold: "JetBrainsMono_700Bold",
};

export const shadows = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  neonOrange: {
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  neonSky: {
    shadowColor: colors.sky,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};
