import "@/App.css";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import CNCDashboard from "@/pages/CNCDashboard";
import InstallPrompt from "@/components/cnc/InstallPrompt";
import Welcome from "@/components/cnc/Welcome";
import { I18nProvider } from "@/lib/i18n";
import { ILL_DEFS, applyTheme, loadTheme, loadWorkshop } from "@/lib/brand";

function App() {
  const [theme, setTheme] = useState(() => loadTheme());
  // İlk açılışta (atölye bilgisi hiç kaydedilmemişse) karşılama ekranı gösterilir
  const [welcome, setWelcome] = useState(() => (loadWorkshop() ? null : "first"));

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <I18nProvider>
      <div className="App">
        {/* İllüstrasyonların ortak gradyan tanımları */}
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs dangerouslySetInnerHTML={{ __html: ILL_DEFS }} />
        </svg>
        <CNCDashboard
          theme={theme}
          onThemeChange={setTheme}
          onEditWorkshop={() => setWelcome("edit")}
        />
        <InstallPrompt />
        {welcome && (
          <Welcome
            mode={welcome}
            theme={theme}
            onThemeChange={setTheme}
            onDone={() => setWelcome(null)}
          />
        )}
        <Toaster
          theme={theme === "dark" ? "dark" : "light"}
          position="top-center"
          duration={3000}
          toastOptions={{
            className: "!rounded-2xl pointer-events-auto",
          }}
          className="!pointer-events-none"
        />
      </div>
    </I18nProvider>
  );
}

export default App;
