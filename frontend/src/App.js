import "@/App.css";
import { Toaster } from "sonner";
import CNCDashboard from "@/pages/CNCDashboard";

function App() {
  return (
    <div className="App dark">
      <CNCDashboard />
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          className:
            "!bg-slate-900/95 !border !border-slate-800 !text-slate-100 backdrop-blur-xl",
        }}
      />
    </div>
  );
}

export default App;
