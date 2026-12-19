import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { LauncherApp } from "@/components/launcher/LauncherApp";
import { useLauncher } from "@/lib/launcher/store";
import "./styles.css";

function App() {
  useEffect(() => {
    void Promise.resolve(useLauncher.persist.rehydrate());
  }, []);
  return <LauncherApp />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
