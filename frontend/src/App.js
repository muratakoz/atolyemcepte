import "@/App.css";
import { Toaster } from "sonner";
import CNCDashboard from "@/pages/CNCDashboard";
import InstallPrompt from "@/components/cnc/InstallPrompt";
import { I18nProvider } from "@/lib/i18n";

function App() {
  return (
    <I18nProvider>
      <div className="App dark">
        <CNCDashboard />
        <InstallPrompt />
        <Toaster
          theme="dark"
          position="top-right"
          duration={3000}
          toastOptions={{
            className:
              "!bg-slate-900/95 !border !border-slate-800 !text-slate-100 backdrop-blur-xl pointer-events-auto",
          }}
          className="!pointer-events-none"
        />
      </div>
    </I18nProvider>
  );
}

export default App;
